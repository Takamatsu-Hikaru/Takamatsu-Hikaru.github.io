(() => {
  const block = document.getElementById('bibtex');
  const code = block.querySelector('code');
  const button = block.querySelector('button');
  const status = button.querySelector('span');
  const copy = status.textContent;
  const zh = document.documentElement.lang.startsWith('zh');
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(code.textContent + '\n');
      copied = true;
    } catch {
      // Local previews and restricted browsers may not expose the Clipboard API.
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch { /* Leave the entry selected. */ }
      if (copied) selection.removeAllRanges();
    }
    status.textContent = copied ? (zh ? '已复制' : 'Copied') : (zh ? '已选中，请手动复制' : 'Selected — copy manually');
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = copy; }, 2000);
  });
})();
