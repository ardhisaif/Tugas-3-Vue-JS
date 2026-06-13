Vue.component('status-badge', {
  template: '#tpl-badge',
  props: {
    qty:    { type: Number, required: true },
    safety: { type: Number, required: true }
  },
  computed: {
    status() {
      if (this.qty === 0)              return 'kosong';
      if (this.qty < this.safety)      return 'menipis';
      return 'aman';
    },
    label() {
      return { aman: 'Aman', menipis: 'Menipis', kosong: 'Kosong' }[this.status];
    },
    icon() {
      return { aman: '✓', menipis: '⚠', kosong: '✕' }[this.status];
    },
    badgeClass() {
      const map = { aman: 'badge-ok', menipis: 'badge-warn', kosong: 'badge-danger' };
      return ['badge', map[this.status]];
    }
  }
});
