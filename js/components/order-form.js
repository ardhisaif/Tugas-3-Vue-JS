Vue.component('order-form', {
  template: '#tpl-order',

  filters: {
    formatRupiah(val) {
      if (val == null) return 'Rp 0';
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
    paket:     { type: Array, default: () => [] },
    ekspedisi: { type: Array, default: () => [] },
    existingDO:{ type: Array, default: () => [] }
  },

  data() {
    return {
      form:   this._emptyForm(),
      errors: {}
    };
  },

  computed: {
    selectedPaket() {
      if (!this.form.paketKode) return null;
      return this.paket.find(p => p.kode === this.form.paketKode) || null;
    },

    nextNoDO() {
      const year   = new Date().getFullYear();
      const prefix = `DO${year}-`;
      const numbers = [];
      this.existingDO.forEach(obj => {
        Object.keys(obj).forEach(key => {
          if (key.startsWith(prefix)) {
            const n = parseInt(key.replace(prefix, ''), 10);
            if (!isNaN(n)) numbers.push(n);
          }
        });
      });
      const next = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
      return prefix + String(next).padStart(4, '0');
    }
  },

  watch: {
    'form.paketKode'(val) {
      const pk = this.paket.find(p => p.kode === val);
      this.form.total = pk ? pk.harga : 0;
      if (pk) this.$root.showToast(`Paket: ${pk.nama} — Rp ${pk.harga.toLocaleString('id-ID')}`, 'info');
    },

    'form.ekspedisi'(val) {
      if (val) this.$root.showToast(`Ekspedisi dipilih: ${val}`, 'info');
    }
  },

  methods: {
    submit() {
      if (!this._validate()) return;
      const newDO = {
        noDO:        this.nextNoDO,
        nim:         this.form.nim,
        nama:        this.form.nama,
        status:      'Dalam Perjalanan',
        ekspedisi:   this.form.ekspedisi,
        tanggalKirim:this.form.tanggalKirim,
        paket:       this.form.paketKode,
        total:       this.form.total,
        perjalanan:  []
      };
      this.$emit('created', newDO);
      this.$root.showToast(`DO ${newDO.noDO} berhasil dibuat!`, 'success');
      this.resetForm();
    },

    resetForm() {
      this.form   = this._emptyForm();
      this.errors = {};
    },

    _emptyForm() {
      const today = new Date();
      const pad   = n => String(n).padStart(2,'0');
      const iso   = `${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate())}`;
      return { nim: '', nama: '', ekspedisi: '', paketKode: '', tanggalKirim: iso, total: 0 };
    },

    _validate() {
      const e = {};
      if (!this.form.nim)        e.nim       = 'NIM wajib diisi';
      else if (!/^\d{6,12}$/.test(this.form.nim)) e.nim = 'NIM harus 6–12 digit angka';
      if (!this.form.nama)       e.nama      = 'Nama wajib diisi';
      if (!this.form.ekspedisi)  e.ekspedisi = 'Pilih ekspedisi';
      if (!this.form.paketKode)  e.paketKode = 'Pilih paket bahan ajar';
      this.errors = e;
      return Object.keys(e).length === 0;
    }
  }
});
