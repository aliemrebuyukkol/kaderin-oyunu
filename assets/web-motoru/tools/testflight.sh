#!/bin/zsh
# Packs the game, archives it for the App Store, and sends it to TestFlight.
#   tools/testflight.sh archive   builds build/<version>-<build>.xcarchive and checks what is inside
#   tools/testflight.sh upload    sends exactly that archive. Sending is a step of its own on purpose: ask first.
# Ids and versions stand in Settings.xcconfig. For the upload: ASC_KEY_ID and ASC_ISSUER_ID as in tools/asc.py.
set -e
cd "${0:A:h}/.."
value() { sed -n "s/^$1 *= *//p" Settings.xcconfig | head -1; }
bundle=$(value PRODUCT_BUNDLE_IDENTIFIER) team=$(value DEVELOPMENT_TEAM) version=$(value MARKETING_VERSION) n=$(value CURRENT_PROJECT_VERSION)
out=build/$version-$n.xcarchive
[[ $1 == archive || $1 == upload ]] || { sed -n 2,5p $0; exit 1 }
[[ -n $team && $bundle != com.example.* ]] || { echo "fill in the bundle id and the team in Settings.xcconfig first"; exit 1 }
sign=()
if [[ -n $ASC_KEY_ID ]]; then
 key=${ASC_KEY_PATH:-$HOME/.private_keys/AuthKey_$ASC_KEY_ID.p8}
 sign=(-allowProvisioningUpdates -authenticationKeyPath $key -authenticationKeyID $ASC_KEY_ID -authenticationKeyIssuerID $ASC_ISSUER_ID)
fi
if [[ $1 == archive ]]; then
 [[ -e $out ]] && { echo "$out exists already: raise CURRENT_PROJECT_VERSION, or move it away"; exit 1 }
 ls iOS/Assets.xcassets/AppIcon.appiconset/*.png >/dev/null 2>&1 || { echo "no icon yet: put a 1024 x 1024 png into AppIcon.appiconset and name it in Contents.json"; exit 1 }
 node test/all.cjs
 python3 pack.py iOS/Game.html
 xcodebuild -quiet -project Game.xcodeproj -scheme Game -configuration Release -destination 'generic/platform=iOS' -archivePath $out $sign archive
 app=$out/Products/Applications/Game.app
 cmp iOS/Game.html $app/Game.html
 codesign --verify --strict $app
 plutil -extract UIApplicationSceneManifest raw -o /dev/null $app/Info.plist
 echo "archived $out, not sent"
else
 [[ -d $out ]] || { echo "no $out: run archive first"; exit 1 }
 [[ -n $ASC_KEY_ID ]] || { echo "ASC_KEY_ID is not set, see tools/asc.py"; exit 1 }
 options=$(mktemp); trap 'rm -f $options' EXIT
 plutil -create xml1 $options
 plutil -insert method -string app-store-connect $options; plutil -insert destination -string upload $options; plutil -insert teamID -string $team $options
 plutil -insert signingStyle -string automatic $options; plutil -insert uploadSymbols -bool true $options; plutil -insert manageAppVersionAndBuildNumber -bool false $options
 xcodebuild -exportArchive -archivePath $out -exportOptionsPlist $options -exportPath build/export-$n $sign
 echo "sent. Apple still has to process it: python3 tools/asc.py builds $bundle"
fi
