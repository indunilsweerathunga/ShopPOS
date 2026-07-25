# Shop POS - Setup & Build Guide

## මොකක්ද මේ?
Sharp Aquos SH-01F (Android 4.4.2, API 19) සඳහා offline POS/Stock management app එකක්. Data
phone එකේ internal storage එකටයි, SD card එකටයි (තියෙනවා නම්) dual-write වෙනවා. Excel (.xlsx)
file එකක් ලෙසින් Sheet01 (stock), Sheet02 (bills), Settings කියලා sheets 3ක් තියෙනවා.

## GitHub එකෙන් APK එක build කරගන්නා විදිය (PC/phone build tools ඕනේ නෑ)

### 1) GitHub Account එකක් හදාගන්න
https://github.com/join

### 2) අලුත් Repository එකක් හදන්න
- github.com → "New repository" → නමක් දෙන්න (උදා: shop-pos) → Create repository

### 3) මේ project එකේ files ටික upload කරන්න
- Repository page එකේ "Add file" → "Upload files"
- මම දුන්න zip එක extract කරලා, **folder structure එකම නොකැඩී** (config.xml, www/ folder එක, .github folder එක ඇතුළුව) drag & drop කරන්න
- **වැදගත්:** `.github` කියලා folder එකක් තියෙනවා dot එකෙන් පටන් ගන්නා - browser upload එකේදී මේක සමහරවිට පේන්නේ නෑ (hidden folder). මේක ගැන පහළ Note එක බලන්න.
- "Commit changes" click කරන්න

### 4) Build එක run කරන්න
- Repository එකේ "Actions" tab එකට යන්න
- "Build POS APK" workflow එක select කරලා "Run workflow" click කරන්න
- විනාඩි 5-10ක් තියෙන්න, build එක ඉවර වෙනකන්
- Build එක ඉවර උනාම, ඒ run එකේ පිටුවට ගිහින් යටින්ම තියෙන "Artifacts" section එකෙන්
  "shop-pos-debug-apk" කියලා download කරගන්න (zip එකක් විදියට එනවා, ඇතුළේ .apk file එක)

### 5) Phone එකට APK එක දාගන්නා විදිය
- APK file එක phone එකට copy කරන්න (USB cable, Bluetooth, Google Drive ආදිය)
- Settings → Security → "Unknown sources" ON කරන්න (Android 4.4 වල මේක තියෙනවා)
- APK file එක tap කරලා install කරන්න

## .github folder එක upload කරන එකේ ප්‍රශ්නයක් ආවොත්
Browser එකෙන් "Add file → Upload files" කලාම සමහරවිට dot-folder එකක් (.github) properly
upload වෙන්නේ නෑ. ඒකට විසඳුම් දෙකක්:

**A) GitHub Desktop app** එකක් (github.com/apps/desktop) install කරලා, ඒකෙන් whole folder එකම
push කරන්න - මේකෙන් hidden folders ඇතුළුව හැම එකක්ම හරියට යනවා.

**B)** මං ඔයාට දෙන zip එකෙන්ම, GitHub repo page එකේ "uploading an existing file" කියන තැනට
zip එකම දාන්නත් පුළුවන් සමහර browsers වල - drag කරලා බලන්න, .github folder එකත් එක්කම යනවද කියලා
upload උනාට පස්සේ repo එකේ "Actions" tab එක පේනවද බලන්න. පේනවා නම් workflow file එක හරියට ගිහින්.

## Printer setup
Bluetooth thermal printer එක phone එකේ Bluetooth settings වලින් **කලින්ම pair කරලා තියෙන්න ඕනේ**
(Settings → Bluetooth → pair). ඊට පස්සේ app එකේ Settings → Printer → Select කරලා pair කරපු
printer එක තෝරන්න.

## Receipt width
Code එකේ `www/js/printer.js` file එකේ `LINE_WIDTH = 32` කියලා තියෙන්නේ 58mm roll සඳහා (32
characters/line). ඔයාගේ printer 80mm roll එකක් නම්, ඒක 48 කියලා වෙනස් කරන්න.

## Data files location
- Primary: Phone shared storage → `/storage/emulated/0/ShopPOS/ShopData.xlsx`
- Backup (SD card තියෙනවා නම්): SD card root → `/ShopPOS/ShopData.xlsx`
(SD card නැති devices වල backup write එක automatically skip වෙනවා, error එකක් නෑ.)
