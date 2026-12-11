(window.HO = window.HO || {}).REGIONS = [
  { id: "marmara", name: "Marmara", color: "#3f7fc4" },
  { id: "ege", name: "Ege", color: "#2aa198" },
  { id: "akdeniz", name: "Akdeniz", color: "#f08a4b" },
  { id: "icanadolu", name: "İç Anadolu", color: "#e3b94a" },
  { id: "karadeniz", name: "Karadeniz", color: "#3d8b4f" },
  { id: "doguanadolu", name: "Doğu Anadolu", color: "#8566b8" },
  { id: "guneydogu", name: "Güneydoğu Anadolu", color: "#c23b4e" }
];
HO.regionById = function (id) { return HO.REGIONS.find(function (r) { return r.id === id; }); };
HO.SUBJECTS = { edebiyat: "Edebiyat", tarih: "Tarih", cografya: "Coğrafya" };
HO.DIFFS = [
  { id: "kolay", name: "Kolay", points: 10 },
  { id: "orta", name: "Orta", points: 15 },
  { id: "zor", name: "Zor", points: 20 }
];
