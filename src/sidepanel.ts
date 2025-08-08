function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node as T;
}

const out = el<HTMLTextAreaElement>('out');
const helloBtn = el<HTMLButtonElement>('hello');
const timeBtn = el<HTMLButtonElement>('time');
const clearBtn = el<HTMLButtonElement>('clear');

function appendLine(text: string) {
  const prefix = out.value ? "\n" : "";
  out.value += `${prefix}${text}`;
  out.scrollTop = out.scrollHeight;
}

helloBtn.addEventListener('click', () => {
  appendLine("Hello from your side panel.");
});

timeBtn.addEventListener('click', () => {
  appendLine(`Now: ${new Date().toLocaleString()}`);
});

clearBtn.addEventListener('click', () => { 
  out.value = ""; 
});
