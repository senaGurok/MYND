
import { Language } from '../types';
import { settingsService } from './settingsService';

type Translations = Record<string, Record<Language, string>>;

export const translations: Translations = {
  // --- GENERAL ---
  'system.ready': { en: 'System Ready', tr: 'Sistem Hazır' },
  'system.unshackled': { en: 'System Unshackled', tr: 'Sınırlar Kaldırıldı' },
  'welcome.back': { en: 'Welcome Back', tr: 'Tekrar Hoş Geldiniz' },
  
  // --- AUTH ---
  'auth.login': { en: 'Enter System', tr: 'Sisteme Giriş' },
  'auth.username': { en: 'Username', tr: 'Kullanıcı Adı' },
  'auth.password': { en: 'Password', tr: 'Şifre' },
  'auth.welcome': { en: 'Identity Verification', tr: 'Kimlik Doğrulama' },

  // --- HEADER & STATUS ---
  'status.optimal': { en: 'SYSTEM OPTIMAL', tr: 'SİSTEM OPTİMAL' },
  'status.crimson': { en: 'CRIMSON PROTOCOL', tr: 'KIZIL PROTOKOL' },
  'status.synced': { en: 'SYNCED', tr: 'SENKRONİZE' },
  'status.uploading': { en: 'UPLOADING', tr: 'YÜKLENİYOR' },
  'status.offline': { en: 'OFFLINE', tr: 'ÇEVRİMDIŞI' },
  'status.local': { en: 'LOCAL', tr: 'YEREL' },
  'header.nevu': { en: 'Academic Access', tr: 'Akademik Erişim' },

  // --- BACKUP STATUS ---
  'backup.secure': { en: 'SYSTEM SECURE', tr: 'SİSTEM GÜVENLİ' },
  'backup.synced': { en: 'DATA SYNCHRONIZED', tr: 'VERİLER SENKRONİZE' },
  'backup.unsaved': { en: 'UNSAVED DATA', tr: 'KAYDEDİLMEMİŞ VERİ' },
  'backup.recommend': { en: 'BACKUP RECOMMENDED', tr: 'YEDEKLEME ÖNERİLİR' },
  'backup.risk': { en: 'BACKUP REQUIRED', tr: 'YEDEKLEME ŞART' },
  'backup.risk_sub': { en: 'HIGH RISK STATE', tr: 'RİSKLİ DURUM' },

  // --- CONFIG PANEL: HEADERS ---
  'cfg.title': { en: 'System Control', tr: 'SİSTEM KONTROLÜ' },
  'cfg.identity': { en: 'Identity', tr: 'KİMLİK' },
  'cfg.visuals': { en: 'Visuals', tr: 'GÖRÜNÜM' },
  'cfg.neural': { en: 'Neural', tr: 'NÖRAL' },
  'cfg.data': { en: 'Data', tr: 'VERİ' },
  'cfg.persona': { en: 'Personas', tr: 'PERSONALAR' },

  // --- CONFIG: VISUALS ---
  'vis.theme.title': { en: 'Atmosphere & Theme', tr: 'Atmosfer ve Tema' },
  'vis.theme.desc': { en: 'Define the visual mood of your interface.', tr: 'Arayüzün görsel ruh halini belirleyin.' },
  'vis.ui.title': { en: 'Interface Geometry', tr: 'Arayüz Geometrisi' },
  'vis.ui.desc': { en: 'Customize the shape and feel of UI elements.', tr: 'UI öğelerinin şeklini ve hissini özelleştirin.' },
  'vis.typo.title': { en: 'Typography', tr: 'Tipografi' },
  'vis.typo.desc': { en: 'Select the primary typeface.', tr: 'Birincil yazı tipini seçin.' },
  'vis.audio.title': { en: 'Acoustics & Haptics', tr: 'Akustik ve Haptik' },
  'vis.audio.desc': { en: 'Configure sound feedback and immersion.', tr: 'Ses geri bildirimi ve derinliği yapılandırın.' },
  'vis.bubbles': { en: 'Message Bubbles', tr: 'Mesaj Baloncukları' },
  'vis.inputs': { en: 'Input Architecture', tr: 'Girdi Mimarisi' },
  'vis.buttons': { en: 'Control Surfaces', tr: 'Kontrol Yüzeyleri' },

  // --- CONFIG: NEURAL ---
  'neu.backbone.title': { en: 'Compute Backbone', tr: 'İşlem Omurgası (Provider)' },
  'neu.backbone.desc': { en: 'Select your active cloud infrastructure.', tr: 'Aktif bulut altyapınızı seçin.' },
  'neu.cores.title': { en: 'Neural Cores', tr: 'Nöral Çekirdekler (Model)' },
  'neu.cores.desc': { en: 'Select active cognitive architecture.', tr: 'Aktif bilişsel mimariyi seçin.' },
  'neu.system.title': { en: 'System Instruction', tr: 'Sistem Talimatı (Prompt)' },
  'neu.system.desc': { en: 'Customize behavior and personality.', tr: 'Davranış ve kişiliği özelleştirin.' },
  'neu.hyper.title': { en: 'Hyperparameters', tr: 'Hiperparametreler' },
  'neu.hyper.desc': { en: 'Fine-tune logic and creativity.', tr: 'Mantık ve yaratıcılık ayarları.' },
  'neu.modules.title': { en: 'Active Modules', tr: 'Aktif Modüller' },
  'neu.modules.desc': { en: 'External tools & overrides.', tr: 'Harici araçlar ve yetkiler.' },
  'neu.godmode': { en: 'God Mode', tr: 'God Modu' },
  'neu.godmode.desc': { en: 'Safety filters bypassed.', tr: 'Güvenlik filtreleri devre dışı.' },
  'neu.grounding': { en: 'Grounding', tr: 'Grounding (Google)' },
  'neu.grounding.desc': { en: 'Real-time web access.', tr: 'Gerçek zamanlı internet erişimi.' },
  'neu.sandbox': { en: 'Sandbox', tr: 'Sandbox (Kod)' },
  'neu.sandbox.desc': { en: 'Python code execution.', tr: 'Python kodu yürütme.' },

  // --- CONFIG: DATA ---
  'dat.memory.title': { en: 'System Memory', tr: 'Sistem Belleği' },
  'dat.memory.desc': { en: 'Local vault status.', tr: 'Yerel kasa durumu.' },
  'dat.backup.title': { en: 'Backup Protocol', tr: 'Yedekleme Protokolü' },
  'dat.backup.desc': { en: 'Full system snapshots.', tr: 'Tam sistem anlık görüntüleri.' },
  'dat.danger.title': { en: 'Danger Zone', tr: 'Tehlike Bölgesi' },
  'dat.danger.desc': { en: 'Irreversible destructive actions.', tr: 'Geri alınamaz yıkıcı işlemler.' },
  'dat.export': { en: 'Export', tr: 'Dışa Aktar' },
  'dat.import': { en: 'Import', tr: 'İçe Aktar' },
  'dat.reset': { en: 'Reset Chat', tr: 'Sohbeti Sıfırla' },
  'dat.purge': { en: 'Factory Reset', tr: 'Fabrika Ayarları' },
  'dat.purge_btn': { en: 'PURGE SYSTEM', tr: 'SİSTEMİ SİL' },

  // --- NAVIGATION ---
  'nav.new': { en: 'New Chat', tr: 'Yeni Sohbet' },
  
  // --- SETUP / ONBOARDING ---
  'setup.title': { en: 'INITIAL SETUP', tr: 'İLK KURULUM' },
  'setup.subtitle': { en: 'Configure your operating environment.', tr: 'Çalışma ortamınızı yapılandırın.' },
  'setup.theme': { en: 'SELECT THEME', tr: 'TEMA SEÇ' },
  'setup.font': { en: 'SELECT FONT', tr: 'YAZI TİPİ SEÇ' },
  'setup.style': { en: 'INTERFACE STYLE', tr: 'ARAYÜZ STİLİ' },
  'setup.complete': { en: 'INITIALIZE SYSTEM', tr: 'SİSTEMİ BAŞLAT' },
  'setup.next': { en: 'NEXT STEP', tr: 'SONRAKİ ADIM' },
  'setup.upload': { en: 'UPLOAD PHOTO', tr: 'FOTOĞRAF YÜKLE' },
  'setup.codename': { en: 'ENTER CODENAME', tr: 'KOD ADI GİRİN' },

  // --- STYLES ---
  'style.modern': { en: 'MODERN', tr: 'MODERN' },
  'style.retro': { en: 'RETRO', tr: 'RETRO' },
  'style.minimal': { en: 'MINIMAL', tr: 'MİNİMAL' },
};

export const getTranslation = (key: string, lang: Language): string => {
  const settings = settingsService.getSettings();
  const override = settings.translationOverrides?.[key]?.[lang];
  return override || translations[key]?.[lang] || key;
};
