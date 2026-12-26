import SwiftUI
import WebKit
import UIKit
import AVFoundation

@main
struct GameApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct GameView: UIViewRepresentable {
    @MainActor func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        // The game's own sounds of nature keep quiet where the player already listens to something.
        if AVAudioSession.sharedInstance().isOtherAudioPlaying {
            config.userContentController.addUserScript(WKUserScript(
                source: "window.__otherMusic = true", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        config.userContentController.add(context.coordinator, name: "touch")
        config.userContentController.addScriptMessageHandler(context.coordinator.shop, contentWorld: .page, name: "shop")
        // The page follows the phone's language until the player picks one in the settings.
        let language = Locale.preferredLanguages.first ?? "en"
        config.userContentController.addUserScript(WKUserScript(
            source: "window.__language = '" + language.filter { $0.isLetter || $0 == "-" } + "'",
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #if targetEnvironment(simulator)
        // The simulator never makes a sound: it would come out of the Mac's speakers.
        config.userContentController.addUserScript(WKUserScript(
            source: "window.__silent = true", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // -pageScript /path/on/the/Mac.js: a test that runs inside the page of the simulator.
        let arguments = ProcessInfo.processInfo.arguments
        if let at = arguments.firstIndex(of: "-pageScript"), let path = arguments.dropFirst(at + 1).first,
           let script = try? String(contentsOfFile: path, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(
                source: script, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        context.coordinator.shop.page = web
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Launch")
        context.coordinator.load(web)
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {}

    static func dismantleUIView(_ web: WKWebView, coordinator: Coordinator) {
        web.configuration.userContentController.removeScriptMessageHandler(forName: "touch")
        web.configuration.userContentController.removeScriptMessageHandler(forName: "shop", contentWorld: .page)
        web.navigationDelegate = nil
    }

    @MainActor final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        let shop = Shop()
        private let tap = UIImpactFeedbackGenerator(style: .soft)
        private let notice = UINotificationFeedbackGenerator()

        func load(_ view: WKWebView) {
            guard let url = Bundle.main.url(forResource: "Game", withExtension: "html") else {
                view.loadHTMLString("<body style='color:white'>Game.html is missing. Run: python3 pack.py iOS/Game.html</body>", baseURL: nil)
                return
            }
            // All artwork is embedded. A file-backed page keeps scores between launches.
            view.loadFileURL(url, allowingReadAccessTo: url)
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load(webView) }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
                  let kind = message.body as? String else { return }
            switch kind {
            case "warning": notice.notificationOccurred(.warning)
            case "success": notice.notificationOccurred(.success)
            case "soft": tap.impactOccurred(intensity: 0.3)
            case "step": tap.impactOccurred(intensity: 0.48)
            default: break
            }
            tap.prepare()
        }
    }
}
