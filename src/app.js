const {members, credits, install} = skinCatalog;
const $ = id => document.getElementById(id);
const expressions = [
  ["通常", "Default", "Default", "Default"],
  ["戦闘", "Battle",  "Default", "Battle"],
  ["パニック", "Panic", "Panic", "Battle"],
  ["死亡", "Default", "Dead", "Default"]
];
const accessories = {
  Cirno:"氷の羽", Satori:"第三の眼", Koishi:"第三の眼", Flandre:"虹色の羽",
  Chen:"二本の尾", Youmu:"半霊", Ran:"九尾", Aya:"黒い翼", Kanako:"注連縄"
};

// Position rear hair, head, brows, eyes, mouth and front hair on the same canvas.
const positions = {
  editor: [[10.3,-19.9],[-7.6,39.7],[-19.7,93.6],[-16.6,131.5],[45.1,179.4],[0,0]],
  floor: [[-3.65,-15],[-12.53,23.76],[-24.78,80.4],[-24.48,115.51],[41.22,166.71,.95],[0,0,.95]]
};
function picture(member, expression, layout, decorated, closeup = false) {
  const svg = $("picture").content.firstElementChild.cloneNode(true);
  const [rear, uniform, head, brow, eye, mouth, front] = svg.children;
  const [, browType, eyeType, mouthType] = expression;
  const parts = member.parts;
  function png(node, source) {
    node.setAttribute("href", "data:image/png;base64," + source);
  }
  png(rear, !decorated && member.plain ? member.plain : parts["Hair/Rear"]);
  png(brow, parts["Face/Eyebrow_" + browType]);
  png(eye, parts["Face/Eye_" + eyeType]);
  png(mouth, parts["Face/Mouth_" + mouthType]);
  png(front, parts["Hair/Front"]);
  [rear, head, brow, eye, mouth, front].forEach((node, index) => {
    const [x,y,s=1] = positions[layout][index];
    node.setAttribute("transform", "translate(" + x + " " + y + ") scale(" + s + ")");
  });
  if (layout === "editor") uniform.remove();
  svg.setAttribute("viewBox", layout === "floor" ? "-58 -21 360 499" :
    closeup ? "1 58 234 224" : "-25 -10 302 300");
  return svg;
}

let selected = members[0], visible = members, expression = expressions[0], layout = "floor";
const picked = new Set();
const cards = new Map();

function portraitButton(caption, title, onClick) {
  const button = document.createElement("button");
  const portrait = document.createElement("span");
  portrait.className = "portrait";
  const label = document.createElement("span");
  label.textContent = caption;
  button.append(portrait, label);
  button.title = title;
  button.setAttribute("aria-label", title);
  button.onclick = onClick;
  return button;
}

for (const member of members) {
  const card = document.createElement("div");
  card.className = "card";
  const button = portraitButton(member.short, member.name, () => {
    show(member);
    if (matchMedia("(max-width:850px)").matches) document.querySelector(".viewer").scrollIntoView();
  });
  button.firstChild.append(picture(member, expressions[0], "editor", true));
  const pick = $("pick").content.firstElementChild.cloneNode(true);
  const check = pick.querySelector("input");
  check.setAttribute("aria-label", member.name + " を保存対象にする");
  check.onchange = () => {
    if (check.checked) picked.add(member);
    else picked.delete(member);
    updateSelection();
  };
  card.append(button, pick);
  cards.set(member, {card, button, check});
  $("roster").append(card);
}
for (const state of expressions) {
  $("states").append(portraitButton(state[0], state[0], () => {
    expression = state;
    show();
  }));
}

function show(member = selected) {
  selected = member;
  const decorated = $("decor").checked;
  $("name").textContent = member.name;
  $("accessory").hidden = !member.plain;
  $("item").textContent = accessories[member.id] || "羽";
  $("hero").replaceChildren(picture(member, expression, layout, decorated));
  $("hero").setAttribute("aria-label", member.name + "・" + expression[0] +
    (!decorated && member.plain ? "・飾りなし" : ""));
  for (const [person, {button}] of cards) button.setAttribute("aria-pressed", member === person);
  expressions.forEach((state, i) => {
    const button = $("states").children[i];
    button.setAttribute("aria-pressed", state === expression);
    button.firstChild.replaceChildren(picture(member, state, "editor", decorated, true));
  });
}
for (const button of $("layout").children) {
  button.onclick = () => {
    layout = button.value;
    for (const option of $("layout").children) option.setAttribute("aria-pressed", option === button);
    show();
  };
}
$("decor").onchange = () => show();
$("light").onclick = () => {
  const bright = $("stage").classList.toggle("light");
  $("light").setAttribute("aria-pressed", bright);
  $("light").querySelector("use").setAttribute("href", bright ? "#night" : "#sun");
};

function move(step) {
  if (visible.length < 2) return;
  show(visible[(visible.indexOf(selected) + step + visible.length) % visible.length]);
  if (matchMedia("(min-width:851px)").matches) {
    cards.get(selected).card.scrollIntoView({block:"nearest"});
  }
}
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
document.addEventListener("keydown", event => {
  if (event.target.matches("input,select") || document.querySelector("dialog[open]") ||
      event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight") move(1);
  if (event.key === "ArrowLeft") move(-1);
});

function normalize(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[\s・]/g, "")
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
}
function filter() {
  const extra = $("extra").getAttribute("aria-pressed") === "true";
  const query = normalize($("query").value);
  visible = members.filter(m => (!extra || m.extra) && normalize(m.name + m.kana + m.id).includes(query));
  for (const [member, {card}] of cards) card.hidden = !visible.includes(member);
  $("roster").hidden = !visible.length;
  $("roster").scrollTop = 0;
  $("empty").hidden = !!visible.length;
  $("count").textContent = visible.length + "人";
  $("prev").disabled = $("next").disabled = visible.length < 2;
  $("all").textContent = visible.length === members.length ? "全選択" : "表示中を選択";
  $("all").disabled = !visible.length;
  if (visible.length && !visible.includes(selected)) show(visible[0]);
}
$("query").oninput = filter;
$("extra").onclick = () => {
  $("extra").setAttribute("aria-pressed", $("extra").getAttribute("aria-pressed") !== "true");
  filter();
};
$("clear").onclick = () => {
  $("query").value = "";
  $("extra").setAttribute("aria-pressed", false);
  filter();
  $("query").focus();
};

function totals(count) { return count + "人・" + count * 10 + "枚"; }
function updateSelection() {
  for (const [member, {check}] of cards) check.checked = picked.has(member);
  $("selection").textContent = "選択中　" + totals(picked.size);
  $("saveZip").disabled = $("none").disabled = !picked.size;
}
$("all").onclick = () => {
  visible.forEach(member => picked.add(member));
  updateSelection();
};
$("none").onclick = () => { picked.clear(); updateSelection(); };

function confirmZip(people) {
  const format = $("format");
  $("fileInfo").textContent = format.selectedOptions[0].textContent + "　" + totals(people.length);
  $("included").replaceChildren(...people.map(member => {
    const li = document.createElement("li");
    li.textContent = member.name;
    return li;
  }));
  $("zipAccessory").hidden = !people.some(member => member.plain);
  $("zipDecor").checked = $("decor").checked;
  $("zipError").textContent = "";
  $("downloadZip").onclick = () => {
    try {
      downloadSkins(people, format.value, $("zipDecor").checked);
      $("confirm").close();
    } catch {
      $("zipError").textContent = "ZIPを作成できませんでした。ページを再読み込みしてお試しください。";
    }
  };
  $("confirm").showModal();
  $("included").scrollTop = 0;
}
$("only").onclick = () => confirmZip([selected]);
$("saveZip").onclick = () => confirmZip(members.filter(member => picked.has(member)));
for (const button of document.querySelectorAll("[data-info]")) {
  button.onclick = () => {
    $("infoTitle").textContent = button.textContent;
    $("details").textContent = button.dataset.info === "install" ? install : credits;
    $("infoDialog").showModal();
    $("details").scrollTop = 0;
  };
}

show();
filter();
updateSelection();
