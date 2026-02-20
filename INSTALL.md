# 🚀 UWV Plain Language Helper - Installatie & Test

## 📦 QUICK INSTALL (5 minuten)

### Stap 1: Chrome Extension installeren
1. Open **Chrome** browser
2. Ga naar `chrome://extensions/`
3. Zet **"Developer mode"** AAN (rechts bovenin)
4. Klik **"Load unpacked"**
5. Selecteer de `uwv-plain-language` folder
6. ✅ Extensie verschijnt met blauw icoon!

### Stap 2: Test de extensie
1. Ga naar **UWV.nl** (bijvoorbeeld: `https://www.uwv.nl/werklozen/`)
2. Zoek naar pagina's met woorden zoals:
   - "inkomstenverzekering"
   - "ww-uitkering" 
   - "participatiewet"
   - "arbeidsgeschiktheid"
3. **Woorden worden geel gemarkeerd** ✨
4. **Klik op gemarkeerde woorden** → tooltip met uitleg
5. **🔍 UWV Helper button** rechts onderaan → pagina uitleg

---

## 🧪 TESTPAGINA'S

### Beste UWV pagina's om te testen:
- https://www.uwv.nl/werklozen/ww-aanvragen/
- https://www.uwv.nl/werkgevers/ziektewet/
- https://www.uwv.nl/werklozen/sollicitatieverplichting/
- https://www.uwv.nl/particulieren/arbeidsgeschiktheid/

### Wat je moet zien:
- **Geel gemarkeerde jargon termen** 
- **Popup tooltips** bij klikken
- **Floating helper button** (rechts onder)
- **Extension popup** (klik op blauw icoon in toolbar)

---

## 🔍 DEBUGGING

### Extension werkt niet?
1. **Check console**: F12 → Console → zoek naar "🚀 UWV Plain Language Helper geactiveerd"
2. **Reload extensie**: chrome://extensions → refresh button
3. **Hard refresh pagina**: Ctrl+Shift+R op UWV.nl
4. **Check permissions**: Extensie moet access hebben tot UWV.nl

### Geen jargon gemarkeerd?
1. **Zoek naar bekende termen**: "ww-uitkering", "ziektewet", "bijstandsuitkering"
2. **Test andere UWV pagina's**: Sommige pagina's hebben meer jargon
3. **Check browser console**: Eventuele JavaScript errors

### Performance issues?
1. **Disable andere extensies** tijdelijk
2. **Test in incognito mode**
3. **Clear cache**: Ctrl+Shift+Delete

---

## 📊 STATISTIEKEN BEKIJKEN

### In Extension Popup:
- **Jargon gevonden**: Aantal termen op huidige pagina
- **Pagina's geholpen**: Totaal aantal bezochte pagina's
- **Woorden vertaald**: Totaal aantal geklilte tooltips

### Advanced Analytics:
```javascript
// Open browser console op UWV.nl en run:
chrome.runtime.sendMessage({type: 'GET_ANALYTICS'}, (data) => {
  console.log('📊 Extension statistieken:', data);
});
```

---

## ⚙️ CONFIGURATIE

### Jargon Dictionary aanpassen:
Edit `content.js` → `UWV_JARGON` object:
```javascript
'nieuwe-term': {
  simple: 'eenvoudige uitleg',
  action: 'wat moet gebruiker doen?'
}
```

### Styling aanpassen:
Edit `styles.css` → aanpassen kleuren/fonts:
```css
.uwv-jargon-highlight {
  background-color: #your-color;
  border-bottom: 2px dotted #your-border;
}
```

---

## 🚀 VOLGENDE STAPPEN

### Ready voor productie?
1. **Zip maken**: `zip -r uwv-helper.zip . -x "*.git*" "INSTALL.md"`
2. **Chrome Web Store**: Upload zip file + €5 fee
3. **Promotional images**: 1280x800, 640x400, 440x280 screenshots
4. **Store description**: Copy from README.md

### Wil je meer features?
1. **AI integration** → Azure OpenAI API
2. **More languages** → Multi-taal support  
3. **Voice mode** → Text-to-speech
4. **Mobile app** → React Native versie

---

## 🆘 SUPPORT

### Issues? 
1. Check deze installatie guide eerst
2. Test in fresh Chrome profile
3. Email: thomas.vedder@uwv.nl
4. Include: Chrome versie + error screenshots

### Success? 
🎉 **GEFELICITEERD!** Je hebt zojuist 's werelds eerste government plain language Chrome extensie geïnstalleerd!

Share screenshots → thomas.vedder@uwv.nl 📸