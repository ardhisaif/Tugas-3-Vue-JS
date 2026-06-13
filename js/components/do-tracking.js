Vue.component('do-tracking', {
  template: '#tpl-tracking',

  filters: {
    formatRupiah(val) {
      if (val == null) return '-';
      return 'Rp ' + Number(val).toLocaleString('id-ID');
    },
    formatTanggal(val) {
      if (!val) return '-';
      const bulan = ['Januari','Februari','Maret','April','Mei','Juni',
                     'Juli','Agustus','September','Oktober','November','Desember'];
      const d = new Date(val);
      if (isNaN(d)) return val;
      return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
    }
  },

  props: {
    data:          { type: Array, required: true },
    paketList:     { type: Array, default: () => [] },
    pengirimanList:{ type: Array, default: () => [] }
  },

  data() {
    const doList = [];
    if (this.data) {
      this.data.forEach(obj => {
        Object.keys(obj).forEach(key => {
          const item = Object.assign({}, obj[key], { noDO: key });
          if (!doList.find(d => d.noDO === key)) doList.push(item);
        });
      });
    }

    return {
      doList,
      searchQuery:   '',
      searched:      false,
      progressInput: {},
      formDO: this._emptyFormDO(),
      doErrors: {}
    };
  },

  computed: {
    filteredDO() {
      if (!this.searchQuery) return this.doList;
      const q = this.searchQuery.toLowerCase();
      return this.doList.filter(d =>
        d.noDO.toLowerCase().includes(q) || (d.nim && d.nim.toLowerCase().includes(q))
      );
    },

    nextNoDO() {
      const year = new Date().getFullYear();
      const prefix = `DO${year}-`;
      const existing = this.doList
        .filter(d => d.noDO.startsWith(prefix))
        .map(d => parseInt(d.noDO.replace(prefix, ''), 10))
        .filter(n => !isNaN(n));
      const next = existing.length > 0 ? Math.max(...existing) + 1 : 1;
      return prefix + String(next).padStart(4, '0');
    },

    selectedPaket() {
      if (!this.formDO.paketKode) return null;
      return this.paketList.find(p => p.kode === this.formDO.paketKode) || null;
    },

    totalDO() {
      return this.doList.length;
    },

    doDalamPerjalanan() {
      return this.doList.filter(d => d.status === 'Dalam Perjalanan').length;
    },

    doTerkirim() {
      return this.doList.filter(d => d.status === 'Terkirim').length;
    }
  },

  watch: {
    data: {
      deep: true,
      handler(val) {
        this._mergeFromData(val);
      }
    },
    'formDO.paketKode'(val) {
      const pk = this.paketList.find(p => p.kode === val);
      if (pk) {
        this.formDO.total = pk.harga;
        this.$root.showToast(`Paket dipilih: ${pk.nama} — Rp ${pk.harga.toLocaleString('id-ID')}`, 'info');
      } else {
        this.formDO.total = 0;
      }
    },

    'formDO.ekspedisi'(val) {
      if (val) this.$root.showToast(`Ekspedisi: ${val}`, 'info');
    },

    doList(newVal, oldVal) {
      if (oldVal && newVal.length > oldVal.length) {
        this.$root.showToast(`Total DO tercatat: ${newVal.length}`, 'info');
      }
    }
  },

  methods: {
    _mergeFromData(data) {
      if (!data) return;
      data.forEach(obj => {
        Object.keys(obj).forEach(key => {
          if (!this.doList.find(d => d.noDO === key)) {
            this.doList.push(Object.assign({}, obj[key], { noDO: key }));
          }
        });
      });
    },
    doSearch() {
      this.searched = true;
    },

    clearSearch() {
      this.searchQuery = '';
      this.searched    = false;
    },

    openAddDO() {
      this.formDO  = this._emptyFormDO();
      this.doErrors = {};
      this.$refs.modalDO.open();
    },

    saveDO() {
      if (!this._validateDO()) return;
      const newDO = {
        noDO:        this.nextNoDO,
        nim:         this.formDO.nim,
        nama:        this.formDO.nama,
        status:      'Dalam Perjalanan',
        ekspedisi:   this.formDO.ekspedisi,
        tanggalKirim:this.formDO.tanggalKirim,
        paket:       this.formDO.paketKode,
        total:       this.formDO.total,
        perjalanan:  []
      };
      this.doList.push(newDO);
      this.$refs.modalDO.close();
      this.$root.showToast(`DO ${newDO.noDO} berhasil ditambahkan`, 'success');
      this.formDO = this._emptyFormDO();
    },

    addProgress(doItem) {
      const ket = (this.progressInput[doItem.noDO] || '').trim();
      if (!ket) {
        this.$root.showToast('Keterangan perjalanan tidak boleh kosong', 'warn');
        return;
      }
      const now   = new Date();
      const waktu = now.getFullYear() + '-' +
                    String(now.getMonth()+1).padStart(2,'0') + '-' +
                    String(now.getDate()).padStart(2,'0') + ' ' +
                    String(now.getHours()).padStart(2,'0') + ':' +
                    String(now.getMinutes()).padStart(2,'0') + ':' +
                    String(now.getSeconds()).padStart(2,'0');

      const idx = this.doList.findIndex(d => d.noDO === doItem.noDO);
      if (idx !== -1) {
        const updated = Object.assign({}, this.doList[idx]);
        updated.perjalanan = [...(updated.perjalanan || []), { waktu, keterangan: ket }];
        Vue.set(this.doList, idx, updated);
      }

      Vue.set(this.progressInput, doItem.noDO, '');
      this.$root.showToast(`Progress ditambahkan ke ${doItem.noDO}`, 'success');
    },

    _emptyFormDO() {
      const today = new Date();
      const pad   = n => String(n).padStart(2,'0');
      const iso   = `${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate())}`;
      return { nim: '', nama: '', ekspedisi: '', paketKode: '', tanggalKirim: iso, total: 0 };
    },

    _validateDO() {
      const e = {};
      if (!this.formDO.nim)        e.nim        = 'NIM wajib diisi';
      else if (!/^\d{6,12}$/.test(this.formDO.nim)) e.nim = 'NIM harus 6–12 digit angka';
      if (!this.formDO.nama)       e.nama       = 'Nama wajib diisi';
      if (!this.formDO.ekspedisi)  e.ekspedisi  = 'Pilih ekspedisi';
      if (!this.formDO.paketKode)  e.paketKode  = 'Pilih paket bahan ajar';
      this.doErrors = e;
      return Object.keys(e).length === 0;
    }
  }
});
