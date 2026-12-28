/* ============================================================
   TAMSHY — демо-бренд для показа white-label калькулятора.
   «Тамшы» — капля по-казахски. Цвета: глубокий синий + аква.
   ============================================================ */

const ACTIVE_BRAND = 'tamshy';

const BRANDS = {
  tamshy: {
    name: 'TAMSHY',
    title: 'Замер и КП',
    colors: {
      form: {
        bg: '#0A2F4A', card: '#0F3F60', inp: '#144C72', border: '#3A7CA5',
        cream: '#F1F6FA', muted: '#A7C4D4', gold: '#5FD0C0', red: '#E2827A'
      },
      pdf: {
        headerBg: '#0A2F4A', headerGold: '#5FD0C0', headerText: '#F1F6FA',
        bgTop: [15, 63, 96], bgBottom: [10, 47, 74],
        gold: [95, 208, 192], cream: [241, 246, 250], muted: [167, 196, 212], border: [58, 124, 165]
      }
    },
    requisites: {
      phone: '+7 700 000 00 00',
      whatsapp: '+7 700 000 00 00',
      instagram: '@tamshy.kz'
    }
  }
};

function brandInfo() {
  const q = (typeof location !== 'undefined' && /[?&]brand=/.test(location.search))
    ? new URLSearchParams(location.search).get('brand')
    : null;
  const key = (q && BRANDS[q]) ? q : ACTIVE_BRAND;
  const b = BRANDS[key] || BRANDS.tamshy;
  const flat = {
    key: key,
    name: b.name,
    title: b.title || 'Замер и КП',
    phone: b.requisites.phone || '',
    whatsapp: b.requisites.whatsapp || '',
    instagram: b.requisites.instagram || '',
    form: b.colors.form
  };
  Object.keys(b.colors.pdf).forEach(k => { flat[k] = b.colors.pdf[k]; });
  return flat;
}