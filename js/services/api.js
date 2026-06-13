const ApiService = {
  _cache: null,

  async loadData() {
    if (this._cache) return this._cache;
    const res = await fetch('/data/dataBahanAjar.json');
    if (!res.ok) throw new Error('Gagal memuat data: ' + res.status);
    this._cache = await res.json();
    return this._cache;
  }
};
