import Foundation
// The purse of the app on its own: phones that share a cloud, refunds, broken files. Run by test/purse.cjs,
// which then checks that game/purse.js reads the same balance out of every state printed here.
final class Cloud: PurseCloud {
    var everything: [String: Any] = [:]
    func put(_ data: Data, _ key: String) { everything[key] = data }
}
let folder = FileManager.default.temporaryDirectory.appendingPathComponent("purse-" + UUID().uuidString)
defer { try? FileManager.default.removeItem(at: folder) }
func check(_ ok: Bool, _ what: String) { if !ok { print("FAIL", what); exit(1) } }
func file(_ name: String) -> URL { folder.appendingPathComponent(name) }
let packs = ["coins": 1200]
/// The same sum as in game/purse.js.
func coins(_ p: Purse) -> Int {
    let s = p.snapshot, all = [s["mine"] as! [String: Any]] + (s["others"] as! [[String: Any]])
    let bills = (s["bills"] as! [[String: Any]]).filter { !($0["revoked"] as! Bool) }
    return all.reduce(0) { $0 + ($1["earned"] as! Int) - ($1["spent"] as! Int) } + bills.reduce(0) { $0 + (packs[$1["product"] as! String] ?? 0) }
}
func owns(_ p: Purse, _ product: String) -> Bool { (p.snapshot["bills"] as! [[String: Any]]).contains { $0["product"] as! String == product && !($0["revoked"] as! Bool) } }
func me(_ p: Purse) -> String { p.snapshot["me"] as! String }
func earn(_ p: Purse, _ earned: Int, _ spent: Int, _ own: [String: Int] = [:]) { p.keep(me: me(p), mine: ["earned": earned, "spent": spent, "own": own], stars: nil) }

/// Hands a state over to the test of the page.
func show(_ p: Purse) {
    let all: [String: Any] = ["state": p.snapshot, "coins": max(0, coins(p)), "set": owns(p, "set")]
    print("STATE " + String(data: try! JSONSerialization.data(withJSONObject: all, options: .sortedKeys), encoding: .utf8)!)
}

// One phone: a purchase that arrives three times counts once, also after a restart.
let cloud = Cloud()
var a = Purse(file: file("a"), device: "A", cloud: cloud)
earn(a, 500, 300, ["world:lake": 1])
for _ in 0..<3 { check(a.enter("1", product: "coins", revoked: false), "entered") }
check(coins(a) == 1400, "counted once")
earn(a, 100, 0)
check(coins(a) == 1400, "an old page takes nothing back")
a = Purse(file: file("a"), device: "A", cloud: cloud)
check(coins(a) == 1400, "kept after a restart")

// A second phone sees the first; both go on without the other and meet again.
let b = Purse(file: file("b"), device: "B", cloud: cloud)
check(coins(b) == 1400 && me(a) != me(b), "the second phone starts with the same purse")
earn(b, 70, 0); earn(a, 520, 300)
check(b.enter("2", product: "coins", revoked: false), "bought on the second")
_ = a.takeFromCloud(); _ = b.takeFromCloud()
check(coins(a) == 2690 && coins(b) == 2690, "both agree: \(coins(a)) \(coins(b))")
show(a); show(b)
check(!a.takeFromCloud(), "no news, no work")

// Refund: on either phone, in any order, it stays refunded.
check(b.enter("2", product: "coins", revoked: true), "refund"); check(b.enter("2", product: "coins", revoked: false), "late echo")
_ = a.takeFromCloud()
check(coins(a) == 1490 && coins(b) == 1490, "refund reaches both")
show(a)
_ = a.enter("3", product: "set", revoked: false); _ = b.enter("4", product: "set", revoked: false); _ = a.takeFromCloud()
a.revoke(product: "set"); _ = b.takeFromCloud()
check(!owns(a, "set") && !owns(b, "set"), "a refunded set is gone everywhere")
show(b)
_ = b.enter("5", product: "set", revoked: false); _ = a.takeFromCloud()
check(owns(a, "set"), "bought again")
show(a)

// Stars join bit by bit. Nonsense from the page is not taken over.
a.keep(me: me(a), mine: nil, stars: ["lake-1": ["mask": 1, "high": 900]]); b.keep(me: me(b), mine: nil, stars: ["lake-1": ["mask": 6, "high": 400]])
_ = a.takeFromCloud()
check(((a.snapshot["stars"] as! [String: Any])["lake-1"] as! [String: Int]) == ["mask": 7, "high": 900], "stars")
let was = coins(a)
a.keep(me: me(a), mine: ["earned": -5, "spent": "x", "own": 3], stars: ["x": 5]); a.keep(me: "someone else", mine: ["earned": 99999], stars: nil)
check(coins(a) == was, "nonsense")

// A backup of phone A put on a new phone C: C gets a record of its own, nothing is counted twice.
try! FileManager.default.copyItem(at: file("a"), to: file("c"))
let c = Purse(file: file("c"), device: "C", cloud: cloud)
check(me(c) != me(a) && coins(c) == coins(a), "a backup on a new phone")
earn(c, 30, 0); _ = a.takeFromCloud()
check(coins(a) == was + 30 && coins(c) == was + 30, "both phones go on")
show(a); show(c)

// The app was deleted and installed again. A broken file is set aside and the cloud fills in.
check(coins(Purse(file: file("d"), device: "D", cloud: cloud)) == was + 30, "installed again")
try! Data("{broken".utf8).write(to: file("a"))
check(coins(Purse(file: file("a"), device: "A", cloud: cloud)) == was + 30, "broken file")
check(try! FileManager.default.contentsOfDirectory(atPath: folder.path).contains { $0.hasPrefix("a.bad-") }, "set aside")
// A file of another version: fields missing here, unknown ones there. Nothing that was paid for is lost.
try! Data(#"{"me":"M","device":"F","mine":{"earned":40},"bills":{"77":{"product":"coins"}},"stars":{"x":{"mask":3}},"later":[1]}"#.utf8).write(to: file("f"))
let f = Purse(file: file("f"), device: "F", cloud: nil)
check(coins(f) == 1240 && me(f) == "M", "a file of another version")
show(f)
check(!(try! FileManager.default.contentsOfDirectory(atPath: folder.path).contains { $0.hasPrefix("f.bad-") }), "not set aside")
// A phone that cannot write must not claim that a purchase is safe.
check(!Purse(file: URL(fileURLWithPath: "/dev/null/x/purse"), device: "E", cloud: nil).enter("9", product: "coins", revoked: false), "unsaved is not entered")
print("Purse of the app OK: two phones, restarts, refunds, backup, broken file")
