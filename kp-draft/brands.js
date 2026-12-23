/* ============================================================
   BRANDS — ЕДИНСТВЕННОЕ МЕСТО НАСТРОЙКИ БРЕНДА (white-label).
   ------------------------------------------------------------
   Чтобы выпустить приложение под другой бренд, достаточно:
   1) добавить/изменить объект бренда в BRANDS;
   2) указать его ключ в ACTIVE_BRAND;
   3) поменять у бренда:
      - name       (название бренда),
      - colors     (цвет бренда: форма + PDF),
      - requisites (реквизиты: телефон, WhatsApp, Instagram).

   Всё остальное (форма, PDF, шапка чертежа, кнопки, meta)
   подтягивается отсюда автоматически.
   Для быстрого предпросмотра другого бренда можно открыть
   страницу с ?brand=almatydush (без смены ACTIVE_BRAND).
   ============================================================ */

const ACTIVE_BRAND = 'studioglass';

const BRANDS = {
  studioglass: {
    name: 'STUDIOGLASS',
    title: 'Замер и КП',
    colors: {
      form: {
        bg: '#0A36A0', card: '#1046C2', inp: '#1A55D6', border: '#5C8DF5',
        cream: '#FFFFFF', muted: '#C2D6FF', gold: '#E0922A', red: '#E2827A'
      },
      pdf: {
        headerBg: '#0A36A0', headerGold: '#E0922A', headerText: '#FFFFFF',
        bgTop: [24, 88, 220], bgBottom: [8, 38, 125],
        gold: [224, 146, 42], cream: [255, 255, 255], muted: [194, 214, 255], border: [92, 141, 245]
      }
    },
    requisites: {
      phone: '+7 777 743 50 70',
      whatsapp: '+7 777 743 50 70',
      instagram: '@studioglass.kz'
    }
  },

  /* Пример второго бренда. Если бренд не нужен — можно удалить. */
  almatydush: {
    name: 'ALMATY DUSH',
    title: 'Замер и КП',
    colors: {
      form: {
        bg: '#14261E', card: '#1C3128', inp: '#20362B', border: '#33493D',
        cream: '#ECE6D8', muted: '#8FA69A', gold: '#D8AD76', red: '#E2827A'
      },
      pdf: {
        headerBg: '#14261E', headerGold: '#D8AD76', headerText: '#ECE6D8',
        bgTop: [28, 49, 40], bgBottom: [20, 38, 30],
        gold: [216, 173, 118], cream: [236, 230, 216], muted: [143, 166, 154], border: [51, 73, 61]
      }
    },
    requisites: {
      phone: '+7 777 766 6603',
      whatsapp: 'wa.me/7777666603',
      instagram: '@almaty_dush'
    }
  }
};

/* Возвращает бренд с «плоскими» полями для совместимости с остальным кодом:
   B.name, B.title, B.form, B.headerBg, B.headerGold, B.headerText,
   B.bgTop, B.bgBottom, B.gold, B.cream, B.muted, B.border,
   B.phone, B.whatsapp, B.instagram. */
function brandInfo() {
  const q = (typeof location !== 'undefined' && /[?&]brand=/.test(location.search))
    ? new URLSearchParams(location.search).get('brand')
    : null;
  const key = (q && BRANDS[q]) ? q : ACTIVE_BRAND;
  const b = BRANDS[key] || BRANDS.studioglass;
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