window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
// The privacy policy relies on these settings: no ad data anywhere, and no analytics cookies in Europe.
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'granted'
});
gtag('consent', 'default', {
  analytics_storage: 'denied',
  region: [
    // European Union
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
    'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
    // Parts of the EU with their own country codes
    'AX', 'GF', 'GP', 'MF', 'MQ', 'RE', 'YT',
    // Iceland, Liechtenstein, Norway, Switzerland and the UK
    'IS', 'LI', 'NO', 'CH', 'GB'
  ]
});
gtag('js', new Date());
