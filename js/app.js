new Vue({
  el: '#app',

  data: {
    tab: 'stok',
    state: {
      stok:          [],
      tracking:      [],
      paket:         [],
      upbjjList:     [],
      kategoriList:  [],
      pengirimanList:[]
    },
    loading: true,
    toasts:  []
  },

  methods: {
    setTab(t) { this.tab = t; },

    showToast(msg, type = 'info', duration = 3000) {
      const id = Date.now() + Math.random();
      this.toasts.push({ id, msg, type });
      setTimeout(() => {
        const idx = this.toasts.findIndex(t => t.id === id);
        if (idx !== -1) this.toasts.splice(idx, 1);
      }, duration);
    },

    handleNewDO(newDO) {
      this.state.tracking.push({ [newDO.noDO]: newDO });
      this.tab = 'tracking';
    }
  },

  async mounted() {
    try {
      const data = await ApiService.loadData();
      this.state.upbjjList      = data.upbjjList      || [];
      this.state.kategoriList   = data.kategoriList   || [];
      this.state.pengirimanList = data.pengirimanList  || [];
      this.state.paket          = data.paket           || [];
      this.state.stok           = (data.stok || []).map(s => Object.assign({}, s));
      this.state.tracking       = (data.tracking || []).map(t => Object.assign({}, t));
    } catch (err) {
      this.showToast('Gagal memuat data: ' + err.message, 'danger', 6000);
    } finally {
      this.loading = false;
    }
  }
});
