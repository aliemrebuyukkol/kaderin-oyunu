import Foundation

/// Coins earned and spent on one installation, and the things taken with them. It only ever grows, so
/// two copies of the same record are joined by taking the larger numbers.
struct PurseRecord: Codable, Equatable {
    var earned = 0
    var spent = 0
    var own: [String: Int] = [:]

    func joined(_ other: PurseRecord) -> PurseRecord {
        PurseRecord(earned: max(earned, other.earned), spent: max(spent, other.spent),
                    own: own.merging(other.own) { max($0, $1) })
    }
}

/// One App Store purchase. The number of the transaction is its key, so it can never count twice.
struct Bill: Codable, Equatable {
    var product: String
    var revoked = false

    func joined(_ other: Bill) -> Bill { Bill(product: product, revoked: revoked || other.revoked) }
}

/// The stars and the best score of one stage.
struct Stars: Codable, Equatable {
    var mask = 0
    var high = 0

    func joined(_ other: Stars) -> Stars { Stars(mask: mask | other.mask, high: max(high, other.high)) }
}

// A later version may add a field. An older file does not have it, and must still be read.
extension PurseRecord {
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        self.init(earned: try c.decodeIfPresent(Int.self, forKey: .earned) ?? 0, spent: try c.decodeIfPresent(Int.self, forKey: .spent) ?? 0,
                  own: try c.decodeIfPresent([String: Int].self, forKey: .own) ?? [:])
    }
}

extension Bill {
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        self.init(product: try c.decode(String.self, forKey: .product), revoked: try c.decodeIfPresent(Bool.self, forKey: .revoked) ?? false)
    }
}

extension Stars {
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        self.init(mask: try c.decodeIfPresent(Int.self, forKey: .mask) ?? 0, high: try c.decodeIfPresent(Int.self, forKey: .high) ?? 0)
    }
}

/// A place the player's phones share. iCloud in the app, a dictionary in the test.
protocol PurseCloud: AnyObject {
    var everything: [String: Any] { get }
    func put(_ data: Data, _ key: String)
}

/// Everything the player owns (the same books as game/purse.js), kept in a file of the app and copied to iCloud. Each installation writes
/// only its own keys there and reads those of the others, so no phone can overwrite another one.
final class Purse {
    private struct State: Codable {
        var me = UUID().uuidString
        var device = ""
        var mine = PurseRecord()
        var others: [String: PurseRecord] = [:]
        var bills: [String: Bill] = [:]
        var stars: [String: Stars] = [:]

        init() {}

        init(from decoder: Decoder) throws {
            let c = try decoder.container(keyedBy: CodingKeys.self)
            me = try c.decodeIfPresent(String.self, forKey: .me) ?? me
            device = try c.decodeIfPresent(String.self, forKey: .device) ?? device
            mine = try c.decodeIfPresent(PurseRecord.self, forKey: .mine) ?? mine
            others = try c.decodeIfPresent([String: PurseRecord].self, forKey: .others) ?? others
            bills = try c.decodeIfPresent([String: Bill].self, forKey: .bills) ?? bills
            stars = try c.decodeIfPresent([String: Stars].self, forKey: .stars) ?? stars
        }
    }

    private var state = State()
    private let file: URL
    private weak var cloud: PurseCloud?

    init(file: URL, device: String, cloud: PurseCloud?) {
        self.file = file
        self.cloud = cloud
        if let data = try? Data(contentsOf: file) {
            if let old = try? JSONDecoder().decode(State.self, from: data) { state = old }
            // A file that cannot be read is set aside, never overwritten.
            else { try? FileManager.default.moveItem(at: file, to: file.appendingPathExtension("bad-\(Int(Date().timeIntervalSince1970))")) }
        }
        if state.device.isEmpty { state.device = device }
        // A backup put on another phone brings the file along. That phone starts a record of its own.
        if state.device != device {
            state.others[state.me] = state.mine
            state.me = UUID().uuidString
            state.mine = PurseRecord()
            state.device = device
        }
        _ = takeFromCloud()
        save()
    }

    /// What the page needs: its own record, those of other phones, all purchases and stars.
    var snapshot: [String: Any] {
        func plain(_ r: PurseRecord) -> [String: Any] { ["earned": r.earned, "spent": r.spent, "own": r.own] }
        return [
            "me": state.me, "mine": plain(state.mine),
            "others": state.others.sorted { $0.key < $1.key }.map { plain($0.value) },
            "bills": state.bills.sorted { $0.key < $1.key }.map { ["id": $0.key, "product": $0.value.product, "revoked": $0.value.revoked] as [String: Any] },
            "stars": state.stars.mapValues { ["mask": $0.mask, "high": $0.high] },
        ]
    }

    /// The page reports its record and stars. It can only add to them, and never says what was paid for.
    @discardableResult
    func keep(me: String?, mine: [String: Any]?, stars: [String: Any]?) -> Bool {
        guard me == nil || me == state.me else { return false }
        func whole(_ value: Any?) -> Int { min(max((value as? NSNumber)?.intValue ?? 0, 0), 1_000_000_000) }
        let before = state.mine, starsBefore = state.stars
        if let mine {
            let own = (mine["own"] as? [String: Any] ?? [:]).filter { whole($0.value) > 0 }.mapValues { _ in 1 }
            state.mine = state.mine.joined(PurseRecord(earned: whole(mine["earned"]), spent: whole(mine["spent"]), own: own))
        }
        for (stage, value) in stars ?? [:] {
            guard let value = value as? [String: Any] else { continue }
            state.stars[stage] = (state.stars[stage] ?? Stars()).joined(Stars(mask: whole(value["mask"]) & 7, high: whole(value["high"])))
        }
        guard state.mine != before || state.stars != starsBefore else { return false }
        return save()
    }

    /// Writes a purchase down. True once it is safely on the phone; only then may it be finished.
    func enter(_ id: String, product: String, revoked: Bool) -> Bool {
        let bill = Bill(product: product, revoked: revoked), old = state.bills[id]
        let new = old?.joined(bill) ?? bill
        if new == old { return true }
        state.bills[id] = new
        if save() { return true }
        state.bills[id] = old
        return false
    }

    /// A refunded set is taken back, whichever phone's purchase it was listed under.
    func revoke(product: String) {
        for (id, bill) in state.bills where bill.product == product && !bill.revoked { state.bills[id]?.revoked = true }
        save()
    }

    /// Joins what other phones have written. True if anything changed.
    func takeFromCloud() -> Bool {
        guard let all = cloud?.everything else { return false }
        let before = snapshotData
        func each<T: Decodable>(_ prefix: String, _ type: T.Type, _ use: (String, T) -> Void) {
            for (key, value) in all where key.hasPrefix(prefix) {
                guard let data = value as? Data, let item = try? JSONDecoder().decode(T.self, from: data) else { continue }
                use(String(key.dropFirst(prefix.count)), item)
            }
        }
        each("record.", PurseRecord.self) { id, record in
            if id == state.me { state.mine = state.mine.joined(record) }
            else { state.others[id] = (state.others[id] ?? PurseRecord()).joined(record) }
        }
        each("bills.", [String: Bill].self) { _, bills in state.bills.merge(bills) { $0.joined($1) } }
        each("stars.", [String: Stars].self) { _, stars in state.stars.merge(stars) { $0.joined($1) } }
        guard snapshotData != before else { return false }
        return save()
    }

    private var snapshotData: Data? {
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        return try? encoder.encode(state)
    }

    @discardableResult
    private func save() -> Bool {
        guard let data = snapshotData else { return false }
        do {
            try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try data.write(to: file, options: .atomic)
        } catch { return false }
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        if let cloud {
            let all = cloud.everything
            func put<T: Encodable>(_ key: String, _ value: T) {
                if let data = try? encoder.encode(value), data != all[key] as? Data { cloud.put(data, key) }
            }
            put("record." + state.me, state.mine)
            if !state.bills.isEmpty { put("bills." + state.me, state.bills) }
            if !state.stars.isEmpty { put("stars." + state.me, state.stars) }
        }
        return true
    }
}
