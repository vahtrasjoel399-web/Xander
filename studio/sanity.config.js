// The editor Ismail uses. One document, "xander", holds everything the site reads (see ../api/content.js).
import { defineConfig, defineField, defineType } from 'sanity';
import { structureTool } from 'sanity/structure';

const UNITS = [['за работу', 'none'], ['за час', 'h'], ['за м²', 'm2'], ['за штуку', 'pc']].map(([title, value]) => ({ title, value }));
const price = (name, title) => defineField({
  name, title, type: 'object', group: 'prices', options: { columns: 3, collapsible: false },
  fields: [
    defineField({ name: 'amount', title: 'Цена, €', type: 'string', description: 'Только число: 25 или 12,50',
      validation: r => r.regex(/^\d{1,5}([.,]\d{1,2})?$/).error('Только число, например 25 или 12,50') }),
    defineField({ name: 'unit', title: 'За что', type: 'string', options: { list: UNITS }, initialValue: 'none' }),
    defineField({ name: 'from', title: 'Писать «от»', type: 'boolean', initialValue: true }),
  ],
});
const three = (name, title, max, group = 'info') => defineField({
  name, title, type: 'object', group,
  fields: [['et', 'По-эстонски'], ['ru', 'По-русски'], ['en', 'По-английски']].map(([l, t]) =>
    defineField({ name: l, title: t, type: 'string', validation: r => r.max(max) })),
});
const photo = (name, title, description) => defineField({ name, title, description, type: 'image', group: 'photos', options: { hotspot: true } });

const site = defineType({
  name: 'siteContent', title: 'Сайт', type: 'document',
  groups: [{ name: 'prices', title: 'Цены', default: true }, { name: 'info', title: 'Информация' }, { name: 'photos', title: 'Фото' }],
  fields: [
    defineField({ name: 'showPrices', title: 'Показывать цены на сайте', type: 'boolean', group: 'prices', initialValue: true }),
    price('installation', 'Кабели и проводка'),
    price('panel', 'Электрощиты'),
    price('lighting', 'Освещение'),
    price('floor', 'Тёплый пол'),
    price('fault', 'Устранение неисправностей'),
    price('low', 'Слаботочка'),
    three('hours', 'Часы работы', 80),
    defineField({ name: 'emergency', title: 'Показывать «24/7»', type: 'boolean', group: 'info', initialValue: false }),
    defineField({ name: 'mtr', title: 'Номер регистрации MTR', type: 'string', group: 'info', validation: r => r.max(40) }),
    defineField({ name: 'certificate', title: 'Номер аттестата (pädevustunnistus)', type: 'string', group: 'info', validation: r => r.max(60) }),
    three('response', 'Как быстро вы можете приехать?', 240),
    three('callout', 'Платные ли выезд и осмотр?', 240),
    three('warranty', 'Есть ли гарантия на работу?', 240),
    photo('photoPanelBefore', '01 · Щит ДО', 'Горизонтальное фото'),
    photo('photoPanelAfter', '01 · Щит ПОСЛЕ', 'Горизонтальное фото, снятое с того же места, что и «до»'),
    photo('photoPanel', '02 · Электрощит', 'Вертикальное фото'),
    photo('photoLighting', '03 · Освещение', 'Вертикальное фото'),
    photo('photoSockets', '04 · Розетки', 'Вертикальное фото'),
    photo('photoCable', '05 · Кабель', 'Вертикальное фото'),
  ],
  preview: { prepare: () => ({ title: 'Сайт Xander' }) },
});

export default defineConfig({
  name: 'xander', title: 'Xander Teenus', projectId: 'coyisrz1', dataset: 'production',
  plugins: [
    structureTool({ structure: S => S.document().schemaType('siteContent').documentId('xander').title('Сайт Xander') }),
  ],
  schema: { types: [site] },
  document: {
    newDocumentOptions: () => [],
    actions: list => list.filter(a => ['publish', 'discardChanges', 'restore'].includes(a.action)),
  },
});
