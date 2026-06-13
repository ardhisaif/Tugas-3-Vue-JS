Vue.component('app-modal', {
  template: '#tpl-modal',
  props: {
    title:      { type: String, default: 'Dialog' },
    showFooter: { type: Boolean, default: true }
  },
  data() {
    return { isOpen: false };
  },
  methods: {
    open()  { this.isOpen = true;  document.body.style.overflow = 'hidden'; },
    close() { this.isOpen = false; document.body.style.overflow = '';       this.$emit('close'); }
  },
  mounted() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }
});
