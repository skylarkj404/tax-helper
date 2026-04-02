const countryDB = {
  Uganda: {
    corporateRate: 0.3, //  for institutions
    nssfRate: 0.05, //employee NSSF contribution
    info: "Taxes fund National Roads (UNRA), Public Hospitals, and Universal Primary Education.",
    tip: "The first UGX 2,820,000 you earn per year is tax-free. Also, ensure you claim deductions for business expenses 'wholly and exclusively' incurred for work.",
  },
};

const countrySelect = document.getElementById("countrySelect");
const incomeInput = document.getElementById("incomeInput");
const taxOutput = document.getElementById("taxOutput");
const payOutput = document.getElementById("payOutput");
const countryName = document.getElementById("countryName");
const taxImportance = document.getElementById("taxImportance");
const taxTip = document.getElementById("taxTip");
const emps = document.getElementById("employee");
const insts = document.getElementById("institution");
const rever = document.getElementById("rev");

// 1.  Annual PAYE for Uganda
function calculateAnnualPAYE(annualIncome) {
  const monthlyIncome = annualIncome / 12;
  let monthlyPAYE = 0;

  if (monthlyIncome <= 235000) {
    monthlyPAYE = 0;
  } else if (monthlyIncome <= 335000) {
    monthlyPAYE = (monthlyIncome - 235000) * 0.1;
  } else if (monthlyIncome <= 410000) {
    monthlyPAYE = 10000 + (monthlyIncome - 335000) * 0.2;
  } else if (monthlyIncome <= 10000000) {
    monthlyPAYE = 25000 + (monthlyIncome - 410000) * 0.3;
  } else {
    monthlyPAYE =
      25000 + (monthlyIncome - 410000) * 0.3 + (monthlyIncome - 10000000) * 0.1;
  }

  return monthlyPAYE * 12;
}

// Finds Gross Income from Net Take-Home Pay
function calculateReversePAYE(annualNetIncome) {
  // To reverse engineer correctly, we first strip the flat 5% NSSF out of the net
  // This gives us the target net income post-PAYE.
  const targetNetForPAYE = annualNetIncome / 0.95;
  const monthlyNet = targetNetForPAYE / 12;

  let monthlyGross = 0;

  // We look at the top take-home limit of each bracket to see where the net lands
  if (monthlyNet <= 235000) {
    monthlyGross = monthlyNet;
  } else if (monthlyNet <= 325000) {
    // Top net of 2nd bracket: 335,000 gross - 10,000 tax = 325,000 net
    monthlyGross = (monthlyNet - 23500) / 0.9;
  } else if (monthlyNet <= 385000) {
    // Top net of 3rd bracket: 410,000 gross - 25,000 tax = 385,000 net
    monthlyGross = (monthlyNet - 57000) / 0.8;
  } else if (monthlyNet <= 7118000) {
    // Top net of 4th bracket: 10,000,000 gross - 2,882,000 tax = 7,118,000 net
    monthlyGross = (monthlyNet - 98000) / 0.7;
  } else {
    // Top bracket (40% marginal rate)
    monthlyGross = (monthlyNet - 1098000) / 0.6;
  }

  return monthlyGross * 12; // Return the total annual gross
}

function updateCalculator() {
  const country = countrySelect.value;
  const data = countryDB[country];
  const inputAmount = parseFloat(incomeInput.value) || 0;

  if (!data) return;

  // Update text elements
  countryName.innerText = country;
  taxImportance.innerText = data.info;
  taxTip.innerText = data.tip;

  let calculatedTax = 0;
  let calculatedOutput = 0;

  //SAFETY CHECK
  let isLowEarner = false;
  if (emps.checked && inputAmount <= 2820000 && !rever.checked) {
    isLowEarner = true;
  }

  // SCENARIO A: REVERSE CALCULATION
  if (rever.checked) {
    let grossSalary = 0;

    if (insts.checked) {
      grossSalary = inputAmount / (1 - data.corporateRate);
    } else if (emps.checked) {
      grossSalary = calculateReversePAYE(inputAmount);
    }

    calculatedTax = grossSalary - inputAmount;
    calculatedOutput = grossSalary;
  }
  // SCENARIO B: FORWARD CALCULATION
  else {
    if (insts.checked) {
      calculatedTax = inputAmount * data.corporateRate;
      calculatedOutput = inputAmount - calculatedTax;
    } else if (emps.checked) {
      if (isLowEarner) {
        // Zero PAYE! They only pay 5% NSSF
        calculatedTax = inputAmount * data.nssfRate;
      } else {
        const annualNSSF = inputAmount * data.nssfRate;
        const annualPAYE = calculateAnnualPAYE(inputAmount);
        calculatedTax = annualPAYE + annualNSSF;
      }

      calculatedOutput = inputAmount - calculatedTax;
    }
  }

  // Handle dynamic labels for clarity
  const taxHeader = document.querySelector(".tax-card h3");
  const payHeader = document.querySelector(".pay-card h3");

  if (rever.checked) {
    taxHeader.innerText = "Tax You Will Pay";
    payHeader.innerText = "Required Gross Income";
  } else {
    taxHeader.innerText = "Estimated Tax";
    payHeader.innerText = "Take-Home Pay";
  }

  // Special tip for low earners
  if (isLowEarner) {
    taxTip.innerText =
      "Good news! Since you earn less than UGX 235,000 a month, your PAYE tax is 0%. You only contribute to your NSSF savings.";
  }

  // Update the UI
  taxOutput.innerText = Math.round(calculatedTax).toLocaleString();
  payOutput.innerText = Math.round(calculatedOutput).toLocaleString();
}
// Event Listeners
countrySelect.addEventListener("change", updateCalculator);
incomeInput.addEventListener("input", updateCalculator);
emps.addEventListener("change", updateCalculator);
insts.addEventListener("change", updateCalculator);
rever.addEventListener("change", updateCalculator);

// Default state setup
emps.checked = true;
updateCalculator();
