Vue.component('ba-stock-table', {
  template: '#tpl-stock',

  filters: {
    formatRupiah(val) {
      if (val == null) return '-';
      return 'Rp ' + Number(val).toLocaleString('id-ID');
    },
    formatBuah(val) {
      if (val == null) return '-';
      return val + ' buah';
    }
  },

  props: {
    items:       { type: Array,  required: true },
    upbjjList:   { type: Array,  default: () => [] },
    kategoriList:{ type: Array,  default: () => [] }
  },

  data() {
    return {
      stok: this.items.map(i => Object.assign({}, i)),
      filterUpbjj:    '',
      filterKategori: '',
      filterReorder:  false,
      sortBy:         '',
      sortDir:        'asc',
      formMode:     'add',
      editIndex:    null,
      form:         this._emptyForm(),
      errors:       {},
      deleteTarget: null,
      deleteIndex:  null
    };
  },

  computed: {
    availableKategori() {
      if (!this.filterUpbjj) return this.kategoriList;
      const set = new Set(
        this.stok.filter(s => s.upbjj === this.filterUpbjj).map(s => s.kategori)
      );
      return this.kategoriList.filter(k => set.has(k));
    },

    filteredStok() {
      let list = this.stok;

      if (this.filterUpbjj)    list = list.filter(s => s.upbjj    === this.filterUpbjj);
      if (this.filterKategori) list = list.filter(s => s.kategori === this.filterKategori);
      if (this.filterReorder)  list = list.filter(s => s.qty < s.safety || s.qty === 0);

      if (this.sortBy) {
        const key = this.sortBy;
        const dir = this.sortDir === 'asc' ? 1 : -1;
        list = list.slice().sort((a, b) => {
          if (typeof a[key] === 'string') return a[key].localeCompare(b[key]) * dir;
          return (a[key] - b[key]) * dir;
        });
      }

      return list;
    },

    reorderCount() {
      return this.stok.filter(s => s.qty < s.safety || s.qty === 0).length;
    },

    stokAman() {
      return this.stok.filter(s => s.qty > 0 && s.qty >= s.safety).length;
    },

    stokMenipis() {
      return this.stok.filter(s => s.qty > 0 && s.qty < s.safety).length;
    },

    stokKosong() {
      return this.stok.filter(s => s.qty === 0).length;
    }
  },

  watch: {
    filterUpbjj(val) {
      this.filterKategori = '';
      if (val) {
        this.$root.showToast(`Filter UT-Daerah: ${val}`, 'info');
      }
    },

    stok: {
      deep: true,
      handler(newVal) {
        const kritis = newVal.filter(s => s.qty === 0);
        if (kritis.length > 0) {
          this.$root.showToast(`${kritis.length} item stok KOSONG!`, 'danger');
        }
      }
    },

    filterReorder(val) {
      if (val) this.$root.showToast('Mode: Tampil item perlu re-order', 'warn');
      else     this.$root.showToast('Filter re-order dinonaktifkan', 'info');
    }
  },

  methods: {
    setSort(col) {
      if (this.sortBy === col) {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortBy  = col;
        this.sortDir = 'asc';
      }
    },

    sortIcon(col) {
      if (this.sortBy !== col) return '⇅';
      return this.sortDir === 'asc' ? '↑' : '↓';
    },

    resetFilter() {
      this.filterUpbjj    = '';
      this.filterKategori = '';
      this.filterReorder  = false;
      this.sortBy         = '';
      this.sortDir        = 'asc';
      this.$root.showToast('Filter direset', 'info');
    },

    openAdd() {
      this.formMode  = 'add';
      this.editIndex = null;
      this.form      = this._emptyForm();
      this.errors    = {};
      this.$refs.modalForm.open();
    },

    openEdit(item) {
      this.formMode  = 'edit';
      this.editIndex = this.stok.findIndex(s => s.kode === item.kode);
      this.form      = Object.assign({}, item);
      this.errors    = {};
      this.$refs.modalForm.open();
    },

    saveForm() {
      if (!this._validate()) return;

      if (this.formMode === 'add') {
        this.stok.push(Object.assign({}, this.form));
        this.$root.showToast(`Bahan ajar ${this.form.kode} berhasil ditambahkan`, 'success');
      } else {
        Vue.set(this.stok, this.editIndex, Object.assign({}, this.form));
        this.$root.showToast(`Bahan ajar ${this.form.judul} diperbarui`, 'success');
      }

      this.$refs.modalForm.close();
      this.resetForm();
    },

    confirmDelete(item) {
      this.deleteTarget = item;
      this.deleteIndex  = this.stok.findIndex(s => s.kode === item.kode);
      this.$refs.modalDelete.open();
    },

    doDelete() {
      const nama = this.deleteTarget.judul;
      this.stok.splice(this.deleteIndex, 1);
      this.$refs.modalDelete.close();
      this.deleteTarget = null;
      this.deleteIndex  = null;
      this.$root.showToast(`${nama} dihapus`, 'danger');
    },

    resetForm() {
      this.form   = this._emptyForm();
      this.errors = {};
    },

    _emptyForm() {
      return { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' };
    },

    _validate() {
      const e = {};
      if (!this.form.kode)     e.kode     = 'Kode MK wajib diisi';
      else if (this.formMode === 'add' && this.stok.some(s => s.kode === this.form.kode))
                               e.kode     = 'Kode MK sudah ada';
      if (!this.form.judul)    e.judul    = 'Judul wajib diisi';
      if (!this.form.kategori) e.kategori = 'Pilih kategori';
      if (!this.form.upbjj)    e.upbjj    = 'Pilih UT-Daerah';
      if (this.form.harga < 0) e.harga    = 'Harga tidak boleh negatif';
      if (this.form.qty   < 0) e.qty      = 'Stok tidak boleh negatif';
      if (this.form.safety< 0) e.safety   = 'Safety tidak boleh negatif';
      this.errors = e;
      return Object.keys(e).length === 0;
    }
  }
});
