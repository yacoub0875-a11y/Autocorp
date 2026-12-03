const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const printButton = document.getElementById("printButton");
const downloadButton = document.getElementById("downloadButton");

document.getElementById("year").textContent = new Date().getFullYear();

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

printButton?.addEventListener("click", () => window.print());

downloadButton?.addEventListener("click", async () => {
  try {
    const response = await fetch("index.html");
    const cssResponse = await fetch("css/business-plan.css");
    const jsResponse = await fetch("js/business-plan.js");

    if (!response.ok || !cssResponse.ok || !jsResponse.ok) {
      throw new Error("Fichier source introuvable.");
    }

    let html = await response.text();
    const css = await cssResponse.text();
    let js = await jsResponse.text();

    const start = js.indexOf(
      'downloadButton?.addEventListener("click", async () => {'
    );
    const end = js.indexOf("const financeIds = [", start);

    if (start !== -1 && end !== -1) {
      js = js.slice(0, start) + js.slice(end);
    }

    html = html.replace(
      '<link rel="stylesheet" href="css/business-plan.css">',
      "<style>\n" + css + "\n</style>"
    );

    html = html.replace(
      /<script src="js\/business-plan\.js(?:\?[^"]*)?"><\/script>/,
      "<script>\n" + js + "\n</script>"
    );

    if (!html.includes("<style>") || !html.includes(css.slice(0, 40))) {
      throw new Error("Le CSS n'a pas été intégré.");
    }

    const blob = new Blob([html], {
      type: "text/html;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Business-Plan-AutoCorp.html";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 3000);
  } catch (error) {
    alert("Export impossible : " + error.message);
    console.error(error);
  }
});

const financeIds = [
  "directSales",
  "directMargin",
  "partnerVolume",
  "partnerCommission",
  "fixedCosts",
  "variableCosts",
  "remunerationTarget",
  "cashAvailable"
];

// AUTOCORP_SAUVEGARDE_AUTO
const financeStorageKey = "autocorp_business_plan_finances_v1";

function restaurerHypothesesFinancieres() {
  try {
    const saved = JSON.parse(localStorage.getItem(financeStorageKey) || "{}");

    for (const id of financeIds) {
      const input = document.getElementById(id);
      if (input && Object.prototype.hasOwnProperty.call(saved, id)) {
        input.value = String(saved[id]);
      }
    }
  } catch (error) {
    console.warn("Restauration des hypothèses impossible.", error);
  }
}

function sauvegarderHypothesesFinancieres() {
  try {
    const saved = {};
    for (const id of financeIds) {
      const input = document.getElementById(id);
      if (input) saved[id] = input.value;
    }
    localStorage.setItem(financeStorageKey, JSON.stringify(saved));
  } catch (error) {
    console.warn("Sauvegarde des hypothèses impossible.", error);
  }
}

restaurerHypothesesFinancieres();

const financeInputs = Object.fromEntries(
  financeIds.map(id => [id, document.getElementById(id)])
);

const money = value =>
  new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0
  }).format(Math.round(value)) + " FCFA";

function updateFinanceCalculator() {
  const status = document.getElementById("financeStatus");
  const values = {};

  for (const [id, input] of Object.entries(financeInputs)) {
    const value = Number(input?.value);

    if (!input || input.value.trim() === "" ||
        !Number.isFinite(value) || value < 0) {
      status.textContent =
        "Vérifie les montants : ils doivent être positifs ou nuls.";
      return;
    }

    values[id] = value;
  }

  if (values.directMargin > 100 ||
      values.partnerCommission > 100) {
    status.textContent =
      "Les taux doivent être compris entre 0 et 100 %.";
    return;
  }

  const directGrossProfit =
    values.directSales * values.directMargin / 100;

  const commissionRevenue =
    values.partnerVolume * values.partnerCommission / 100;

  const contribution = directGrossProfit + commissionRevenue;
  const operatingExpenses = values.fixedCosts + values.variableCosts;

  // La trésorerie saisie doit être disponible après les autres dépenses.
  const remunerationPaid = Math.min(
    values.remunerationTarget,
    values.cashAvailable
  );

  const totalExpenses = operatingExpenses + remunerationPaid;
  const result = contribution - totalExpenses;

  document.getElementById("directGrossProfit").textContent =
    money(directGrossProfit);
  document.getElementById("commissionRevenue").textContent =
    money(commissionRevenue);
  document.getElementById("totalContribution").textContent =
    money(contribution);
  document.getElementById("operatingExpenses").textContent =
    money(operatingExpenses);
  document.getElementById("remunerationTargetDisplay").textContent =
    money(values.remunerationTarget);
  document.getElementById("remunerationPaid").textContent =
    money(remunerationPaid);
  document.getElementById("totalExpenses").textContent =
    money(totalExpenses);
  document.getElementById("monthlyResult").textContent =
    (result < 0 ? "−" : "") + money(Math.abs(result));

  const marginRate = values.directMargin / 100;
  const requiredSales = marginRate > 0
    ? Math.max(0, (totalExpenses - commissionRevenue) / marginRate)
    : (commissionRevenue >= totalExpenses ? 0 : null);

  document.getElementById("directBreakEven").textContent =
    requiredSales === null
      ? "Impossible avec une marge directe de 0 %"
      : money(Math.ceil(requiredSales));
   // Objectifs financiers mensuels AutoCorp
  const totalVolume = values.directSales + values.partnerVolume;

  const contributionRate = totalVolume > 0
    ? (
        values.directSales * values.directMargin / 100 +
        values.partnerVolume * values.partnerCommission / 100
      ) / totalVolume
    : 0;

  const breakEvenVolume = contributionRate > 0
    ? totalExpenses / contributionRate
    : null;

  const targetVolume = contributionRate > 0
    ? (operatingExpenses + values.remunerationTarget) / contributionRate
    : null;

  const profitTargetVolume = contributionRate > 0
    ? (
        operatingExpenses + values.remunerationTarget + 100000
      ) / contributionRate
    : null;

  const breakEvenElement = document.getElementById("breakEvenVolume");
  const targetElement = document.getElementById("targetVolume");
  const profitElement = document.getElementById("profitTargetVolume");

  if (breakEvenElement) {
    breakEvenElement.textContent = breakEvenVolume === null
      ? "Impossible avec ces taux"
      : money(Math.ceil(breakEvenVolume));
  }

  if (targetElement) {
    targetElement.textContent = targetVolume === null
      ? "Impossible avec ces taux"
      : money(Math.ceil(targetVolume));
  }

  if (profitElement) {
    profitElement.textContent = profitTargetVolume === null
      ? "Impossible avec ces taux"
      : money(Math.ceil(profitTargetVolume));

  }

  if (remunerationPaid < values.remunerationTarget) {
    status.textContent =
      "Rémunération limitée à " + money(remunerationPaid) +
      " sur " + money(values.remunerationTarget) +
      " demandés. Vérifie la trésorerie avant tout versement.";
  } else if (result > 0) {
    status.textContent =
      "Résultat mensuel positif après rémunération versée : " +
      money(result) + ".";
  } else if (result < 0) {
    status.textContent =
      "Perte mensuelle après rémunération versée : " +
      money(Math.abs(result)) +
      ". Augmente la contribution ou réduis les charges.";
  } else {
    status.textContent =
      "Équilibre mensuel atteint après rémunération versée.";
  }
}

financeIds.forEach(id => {
  financeInputs[id]?.addEventListener("input", () => {
    sauvegarderHypothesesFinancieres();
    updateFinanceCalculator();
  });
});

updateFinanceCalculator();
