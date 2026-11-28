/**
 * Màn khởi động (GOAT-DESIGN.md §6 "Boot splash"): khung và style nằm sẵn trong index.html để hiện ngay khung hình
 * đầu tiên. Gọi hàm này khi trang đầu tiên đã sẵn sàng: mờ dần (0.45s), không sớm hơn 0.8s sau khi tải trang
 * (tránh chớp), rồi gỡ khỏi DOM. Giống hệt ở client và auth.
 */
export function hideBootSplash(): void {
  const splash = document.getElementById('goat-boot');
  if (!splash || splash.classList.contains('is-leaving')) return;
  const wait = Math.max(0, 800 - performance.now());
  window.setTimeout(() => {
    splash.classList.add('is-leaving');
    window.setTimeout(() => splash.remove(), 450);
  }, wait);
}
