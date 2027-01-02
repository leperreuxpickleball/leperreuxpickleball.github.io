# Réglages iPhone et Android, icônes et écrans de démarrage
import re,os,json,numpy as np
from PIL import Image,ImageDraw
src=Image.open('/home/claude/stores/medias/icone-1024.png').convert('RGB');NAVY=(11,35,80)
A='ios/App/App/Assets.xcassets/';src.save(A+'AppIcon.appiconset/AppIcon-512@2x.png')
def splash(w,h):
    im=Image.new('RGB',(w,h),NAVY);s=int(min(w,h)*.34);i=src.resize((s,s),Image.LANCZOS);k=Image.new('L',(s*2,s*2),0);ImageDraw.Draw(k).rounded_rectangle((0,0,s*2-1,s*2-1),int(s*.44),fill=255);im.paste(i,((w-s)//2,(h-s)//2),k.resize((s,s),Image.LANCZOS));return im
for f in os.listdir(A+'Splash.imageset'):
    if f.endswith('.png'):splash(2732,2732).save(A+'Splash.imageset/'+f)
P='android/app/src/main/res/'
for d,n in(('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)):
    b=src.resize((n,n),Image.LANCZOS);b.save(P+f'mipmap-{d}/ic_launcher.png')
    k=Image.new('L',(n*4,n*4),0);ImageDraw.Draw(k).ellipse((0,0,n*4-1,n*4-1),fill=255);q=b.convert('RGBA');q.putalpha(k.resize((n,n),Image.LANCZOS));q.save(P+f'mipmap-{d}/ic_launcher_round.png')
    N=int(n*108/48);f=Image.new('RGBA',(N,N),NAVY+(255,));z=int(N*.56);k=Image.new("L",(z*4,z*4),0);ImageDraw.Draw(k).rounded_rectangle((0,0,z*4-1,z*4-1),int(z*.9),fill=255);f.paste(src.resize((z,z),Image.LANCZOS),((N-z)//2,(N-z)//2),k.resize((z,z),Image.LANCZOS));f.save(P+f'mipmap-{d}/ic_launcher_foreground.png')
for r,_,l in os.walk(P):
    for f in l:
        if f=='splash.png':p=os.path.join(r,f);splash(*Image.open(p).size).save(p)
open(P+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B2350</color>\n</resources>\n')
def ed(f,prs):
    s=open(f).read()
    for a,b in prs:
        if b in s:continue
        assert a in s,(f,a);s=s.replace(a,b)
    open(f,'w').write(s)
ed(P+'values/strings.xml',[('<string name="app_name">Pickleball World Tour','<string name="app_name">Pickleball WT')])
ed(P+'values/styles.xml',[('<item name="android:background">@drawable/splash</item>','<item name="windowSplashScreenBackground">#0B2350</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>')])
# Le jeu n'utilise pas Internet, mais la vue web de Capacitor demande cette permission
g=open('android/app/build.gradle').read()
if 'PWT_KEYSTORE' not in g:
    g=g.replace('versionCode 1','versionCode = (System.getenv("PWT_BUILD") ?: "1").toInteger()').replace('versionName "1.0"','versionName "1.0.0"')
    g=g.replace('    buildTypes {\n        release {','''    signingConfigs {
        release {
            if (System.getenv("PWT_KEYSTORE")) {
                storeFile file(System.getenv("PWT_KEYSTORE"))
                storePassword System.getenv("PWT_KEYSTORE_PASSWORD")
                keyAlias "pwt"
                keyPassword System.getenv("PWT_KEYSTORE_PASSWORD")
            }
        }
    }
    buildTypes {
        release {
            if (System.getenv("PWT_KEYSTORE")) { signingConfig signingConfigs.release }''');open('android/app/build.gradle','w').write(g)
# iPhone
ed('ios/App/App/Info.plist',[('<string>armv7</string>','<string>arm64</string>'),('<key>CFBundleDevelopmentRegion</key>\n\t<string>en</string>','<key>CFBundleDevelopmentRegion</key>\n\t<string>fr</string>\n\t<key>CFBundleLocalizations</key>\n\t<array>\n\t\t<string>fr</string>\n\t\t<string>en</string>\n\t</array>\n\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n\t<key>LSApplicationCategoryType</key>\n\t<string>public.app-category.sports-games</string>\n\t<key>UIStatusBarHidden</key>\n\t<true/>\n\t<key>UIRequiresFullScreen</key>\n\t<true/>'),('<string>Pickleball World Tour</string>','<string>Pickleball WT</string>')])
open('ios/App/App/PrivacyInfo.xcprivacy','w').write('''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>NSPrivacyTracking</key>
	<false/>
	<key>NSPrivacyTrackingDomains</key>
	<array/>
	<key>NSPrivacyCollectedDataTypes</key>
	<array/>
	<key>NSPrivacyAccessedAPITypes</key>
	<array>
		<dict>
			<key>NSPrivacyAccessedAPIType</key>
			<string>NSPrivacyAccessedAPICategoryUserDefaults</string>
			<key>NSPrivacyAccessedAPITypeReasons</key>
			<array>
				<string>CA92.1</string>
			</array>
		</dict>
	</array>
</dict>
</plist>
''')
X='ios/App/App.xcodeproj/project.pbxproj';s=open(X).read();s=s.replace('TARGETED_DEVICE_FAMILY = "1,2"','TARGETED_DEVICE_FAMILY = 1').replace('MARKETING_VERSION = 1.0;','MARKETING_VERSION = 1.0.0;')
if 'PrivacyInfo' not in s:
    s=s.replace('/* End PBXBuildFile section */','\t\tA1B2C3D41FED79650016851F /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = A1B2C3D31FED79650016851F /* PrivacyInfo.xcprivacy */; };\n/* End PBXBuildFile section */').replace('/* End PBXFileReference section */','\t\tA1B2C3D31FED79650016851F /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };\n/* End PBXFileReference section */')
    a='\t\t\t\t2FAD9762203C412B000D30F8 /* config.xml */,\n';assert s.count(a)==1;s=s.replace(a,a+'\t\t\t\tA1B2C3D31FED79650016851F /* PrivacyInfo.xcprivacy */,\n')
    a='\t\t\t\t2FAD9763203C412B000D30F8 /* config.xml in Resources */,\n';assert s.count(a)==1;s=s.replace(a,a+'\t\t\t\tA1B2C3D41FED79650016851F /* PrivacyInfo.xcprivacy in Resources */,\n')
open(X,'w').write(s)
import plistlib;print(plistlib.load(open('ios/App/App/Info.plist','rb'))['CFBundleDisplayName'],plistlib.load(open('ios/App/App/PrivacyInfo.xcprivacy','rb')).keys())
