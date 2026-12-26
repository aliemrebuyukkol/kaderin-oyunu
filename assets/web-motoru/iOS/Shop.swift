import StoreKit
import UIKit
import WebKit

/// iCloud's small key-value store. Without the iCloud permission it simply stays on this phone.
final class SharedPurse: PurseCloud {
    let store = NSUbiquitousKeyValueStore.default
    var everything: [String: Any] { store.dictionaryRepresentation }
    func put(_ data: Data, _ key: String) { store.set(data, forKey: key) }
}

/// Everything that has to do with money. The page asks through the message handler "shop"; the answer is
/// always what the App Store itself has verified. A purchase is written into the purse first and
/// finished afterwards, so one that is cut short is delivered again at the next start.
@MainActor
final class Shop: NSObject, WKScriptMessageHandlerWithReply {
    /// Every product id begins with the id of the app, here and in game/shop.js (FAMILY). Others are not answered.
    private static let family = (Bundle.main.bundleIdentifier ?? "") + "."
    private let cloud = SharedPurse()
    private let purse: Purse
    private var products: [String: Product] = [:]
    private var listeners: [Task<Void, Never>] = []
    private var cloudNews: NSObjectProtocol?
    weak var page: WKWebView?

    override init() {
        let folder = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        purse = Purse(file: folder.appendingPathComponent("purse.json"),
                      device: UIDevice.current.identifierForVendor?.uuidString ?? "phone", cloud: cloud)
        super.init()
        listeners = [
            Task { [weak self] in for await result in Transaction.updates { await self?.deliver(result) } },
            Task { [weak self] in for await result in Transaction.unfinished { await self?.deliver(result) } },
            Task { [weak self] in await self?.lookBack() },
        ]
        cloudNews = NotificationCenter.default.addObserver(
            forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: cloud.store, queue: .main
        ) { [weak self] _ in Task { @MainActor in if self?.purse.takeFromCloud() == true { self?.tellPage() } } }
        cloud.store.synchronize()
    }

    deinit {
        listeners.forEach { $0.cancel() }
        if let cloudNews { NotificationCenter.default.removeObserver(cloudNews) }
    }

    /// Writes one verified transaction down, then finishes it.
    @discardableResult
    private func deliver(_ result: VerificationResult<Transaction>) async -> Bool {
        guard case .verified(let transaction) = result, transaction.productID.hasPrefix(Self.family),
              purse.enter(String(transaction.id), product: transaction.productID, revoked: transaction.revocationDate != nil)
        else { return false }
        await transaction.finish()
        tellPage()
        return true
    }

    /// Sets bought earlier or on another phone, and purchases that were refunded meanwhile. Used packs
    /// of coins are not in this list, so restoring never brings coins a second time.
    private func lookBack() async {
        var sets: Set<String> = []
        for await result in Transaction.all {
            guard case .verified(let transaction) = result, transaction.productID.hasPrefix(Self.family) else { continue }
            _ = purse.enter(String(transaction.id), product: transaction.productID, revoked: transaction.revocationDate != nil)
            if transaction.productType == .nonConsumable { sets.insert(transaction.productID) }
        }
        // The newest purchase of a set decides: refunded means gone, bought again means back.
        for id in sets {
            guard case .verified(let newest)? = await Transaction.latest(for: id), newest.revocationDate != nil else { continue }
            purse.revoke(product: id)
        }
        tellPage()
    }

    private func tellPage() {
        guard let page, let data = try? JSONSerialization.data(withJSONObject: purse.snapshot),
              let text = String(data: data, encoding: .utf8) else { return }
        page.evaluateJavaScript("window.purseChanged?.(\(text))")
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) async -> (Any?, String?) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
              let body = message.body as? [String: Any], let what = body["what"] as? String else { return (nil, "not for the shop") }
        switch what {
        case "purse":
            return (purse.snapshot, nil)
        case "keep":
            purse.keep(me: body["me"] as? String, mine: body["mine"] as? [String: Any], stars: body["stars"] as? [String: Any])
            return (["kept": true], nil)
        case "products":
            let ids = (body["ids"] as? [String] ?? []).filter { $0.hasPrefix(Self.family) }
            if let found = try? await Product.products(for: ids) { for product in found { products[product.id] = product } }
            return (["products": ids.compactMap { id in products[id].map { ["id": id, "price": $0.displayPrice] } }], nil)
        case "buy":
            guard let id = body["id"] as? String, let product = products[id] else { return (["state": "failed"], nil) }
            return (["state": await buy(product), "purse": purse.snapshot] as [String: Any], nil)
        case "restore":
            do { try await AppStore.sync() } catch StoreKitError.userCancelled { return (["state": "cancelled"], nil) } catch { return (["error": "sync"], nil) }
            await lookBack()
            return (["purse": purse.snapshot], nil)
        default:
            return (nil, "unknown request")
        }
    }

    private func buy(_ product: Product) async -> String {
        guard AppStore.canMakePayments else { return "blocked" }
        do {
            switch try await product.purchase() {
            case .success(let result):
                if await deliver(result) { return "bought" }
                // Paid, but the phone could not write it down: it stays unfinished and comes again at the next start.
                if case .verified = result { return "unsaved" }
                return "failed"
            case .pending: return "pending"
            case .userCancelled: return "cancelled"
            @unknown default: return "failed"
            }
        } catch { return "failed" }
    }
}
