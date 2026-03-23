import { prisma } from "./prisma";

export async function seedMockInvoices(userId: string) {
  const clients = await prisma.client.findMany({ where: { userId } });
  if (clients.length === 0) return;

  const now = new Date();

  const invoiceData = [
    // Meridian
    { clientId: clients[0].id, vendorName: "DLF Properties Ltd", invoiceNo: "INV-2025-001", amount: 85000, status: "APPROVED", category: "Rent", dueDate: new Date(now.getFullYear(), now.getMonth(), 28) },
    { clientId: clients[0].id, vendorName: "Infosys BPO", invoiceNo: "INV-2025-047", amount: 124000, status: "PROCESSING", category: "IT Services", dueDate: new Date(now.getFullYear(), now.getMonth(), 15) },
    { clientId: clients[0].id, vendorName: "Wipro Ltd", invoiceNo: "INV-2025-089", amount: 56000, status: "RECEIVED", category: "Software", dueDate: new Date(now.getFullYear(), now.getMonth(), 20) },
    { clientId: clients[0].id, vendorName: "National Insurance", invoiceNo: "INV-2025-003", amount: 210000, status: "PAID", category: "Insurance", dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 10) },
    { clientId: clients[0].id, vendorName: "Amazon AWS", invoiceNo: "INV-2025-112", amount: 14800, status: "OVERDUE", category: "Cloud", dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 5) },
    // Clearfield
    { clientId: clients[1].id, vendorName: "Bloomberg LP", invoiceNo: "BLM-Q1-2025", amount: 288000, status: "APPROVED", category: "Data Services", dueDate: new Date(now.getFullYear(), now.getMonth(), 25) },
    { clientId: clients[1].id, vendorName: "Deloitte India", invoiceNo: "DEL-2025-441", amount: 1200000, status: "PROCESSING", category: "Audit Fees", dueDate: new Date(now.getFullYear(), now.getMonth(), 18) },
    { clientId: clients[1].id, vendorName: "Khaitan & Co", invoiceNo: "KH-2025-078", amount: 450000, status: "RECEIVED", category: "Legal", dueDate: new Date(now.getFullYear(), now.getMonth(), 22) },
    // Vertex
    { clientId: clients[2].id, vendorName: "TATA Steel", invoiceNo: "TS-2025-8821", amount: 4500000, status: "APPROVED", category: "Raw Materials", dueDate: new Date(now.getFullYear(), now.getMonth(), 31) },
    { clientId: clients[2].id, vendorName: "Maersk Logistics", invoiceNo: "MAE-2025-441", amount: 920000, status: "OVERDUE", category: "Freight", dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 15) },
    { clientId: clients[2].id, vendorName: "Siemens India", invoiceNo: "SIE-2025-229", amount: 850000, status: "RECEIVED", category: "Equipment", dueDate: new Date(now.getFullYear(), now.getMonth(), 10) },
    { clientId: clients[2].id, vendorName: "CPCB Compliance", invoiceNo: "ENV-2025-44", amount: 320000, status: "PROCESSING", category: "Compliance", dueDate: new Date(now.getFullYear(), now.getMonth(), 8) },
  ];

  for (const inv of invoiceData) {
    await prisma.invoice.create({ data: inv });
  }
}

export async function seedMockData(userId: string) {
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Client 1: Meridian Partners LLC
  const meridian = await prisma.client.create({
    data: {
      name: "Meridian Partners LLC",
      userId,
      status: "ACTIVE",
      industry: "Professional Services",
      closeDay: 28,
      lastClose: new Date(now.getFullYear(), now.getMonth() - 1, 28),
    },
  });

  // Transactions for Meridian (30, 5 unmatched)
  const meridianTxns = [
    { description: "Office Rent - March", amount: -8500, account: "Rent Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Henderson Co", amount: 12000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Software Subscriptions", amount: -1240, account: "Software Expense", matched: true, category: "Operating" },
    { description: "Payroll - Partners", amount: -45000, account: "Salaries Expense", matched: true, category: "Payroll" },
    { description: "Client Fee - Apex LLC", amount: 8500, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Office Supplies", amount: -320, account: "Office Expense", matched: true, category: "Operating" },
    { description: "Insurance Premium", amount: -2100, account: "Insurance Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Riverside Group", amount: 15000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Utilities", amount: -650, account: "Utilities Expense", matched: true, category: "Operating" },
    { description: "Professional Development", amount: -1800, account: "Training Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Northfield Inc", amount: 9200, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Travel - Client Meeting", amount: -890, account: "Travel Expense", matched: true, category: "Operating" },
    { description: "Marketing - LinkedIn Ads", amount: -500, account: "Marketing Expense", matched: true, category: "Marketing" },
    { description: "Legal Retainer", amount: -3000, account: "Legal Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Summit Corp", amount: 11000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Bank Charges", amount: -75, account: "Bank Charges", matched: true, category: "Finance" },
    { description: "Equipment Lease", amount: -1200, account: "Equipment Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Pinnacle LLC", amount: 7800, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Cleaning Services", amount: -400, account: "Facilities Expense", matched: true, category: "Operating" },
    { description: "Postage and Courier", amount: -125, account: "Office Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Harbor Group", amount: 13500, account: "Revenue", matched: true, category: "Revenue" },
    { description: "IT Support Services", amount: -850, account: "IT Expense", matched: true, category: "Operating" },
    { description: "Telephone and Internet", amount: -290, account: "Communications Expense", matched: true, category: "Operating" },
    { description: "Client Fee - Crestview LLC", amount: 6500, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Parking and Transport", amount: -180, account: "Travel Expense", matched: true, category: "Operating" },
    // 5 unmatched
    { description: "Unknown Transfer - 03/15", amount: -2500, account: "Suspense", matched: false, category: null },
    { description: "ACH Credit - REF#88421", amount: 3200, account: "Suspense", matched: false, category: null },
    { description: "Wire Transfer OUT", amount: -5000, account: "Suspense", matched: false, category: null },
    { description: "Refund - Vendor #4421", amount: 780, account: "Suspense", matched: false, category: null },
    { description: "Adjustment - Prior Period", amount: -1100, account: "Suspense", matched: false, category: null },
  ];

  for (let i = 0; i < meridianTxns.length; i++) {
    const t = meridianTxns[i];
    await prisma.transaction.create({
      data: {
        clientId: meridian.id,
        date: new Date(now.getFullYear(), now.getMonth(), (i % 28) + 1),
        description: t.description,
        amount: t.amount,
        account: t.account,
        matched: t.matched,
        category: t.category,
      },
    });
  }

  // Journal entries for Meridian
  await prisma.journalEntry.createMany({
    data: [
      {
        clientId: meridian.id,
        date: thisMonth,
        debit: "Accrued Expenses",
        credit: "Accounts Payable",
        amount: 8500,
        memo: "Accrue March rent - invoice not yet received",
        status: "DRAFT",
        aiReason: "Rent expense is consistent with prior months ($8,500/mo). Invoice typically arrives on the 5th. Accrual recommended to match expense to period.",
      },
      {
        clientId: meridian.id,
        date: thisMonth,
        debit: "Prepaid Insurance",
        credit: "Insurance Expense",
        amount: 700,
        memo: "Reclassify prepaid portion of annual insurance premium",
        status: "DRAFT",
        aiReason: "Annual premium of $2,100 paid in January. 4 months remain prepaid ($700). Reclassification required under accrual basis.",
      },
      {
        clientId: meridian.id,
        date: thisMonth,
        debit: "Accounts Receivable",
        credit: "Revenue",
        amount: 6500,
        memo: "Unbilled revenue - Crestview LLC March services",
        status: "POSTED",
        aiReason: "Services rendered in March per engagement letter but not yet invoiced. Revenue recognition under ASC 606 requires recognition when performance obligation is satisfied.",
      },
    ],
  });

  // Documents for Meridian
  await prisma.document.createMany({
    data: [
      { clientId: meridian.id, name: "March Bank Statement - Operating", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 5) },
      { clientId: meridian.id, name: "March Bank Statement - Savings", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 5) },
      { clientId: meridian.id, name: "Credit Card Statement - AMEX", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 7) },
      { clientId: meridian.id, name: "Payroll Register - March", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 7) },
      { clientId: meridian.id, name: "Lease Agreement Amendment", status: "PENDING", dueDate: new Date(now.getFullYear(), now.getMonth(), 15) },
      { clientId: meridian.id, name: "Insurance Certificate 2025", status: "PENDING", dueDate: new Date(now.getFullYear(), now.getMonth(), 15) },
    ],
  });

  // Client 2: Clearfield Advisory Group
  const clearfield = await prisma.client.create({
    data: {
      name: "Clearfield Advisory Group",
      userId,
      status: "ACTIVE",
      industry: "Financial Services",
      closeDay: 25,
      lastClose: new Date(now.getFullYear(), now.getMonth() - 1, 25),
    },
  });

  const clearfieldTxns = [
    { description: "Management Fee - Q1", amount: 25000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Office Rent", amount: -6200, account: "Rent Expense", matched: true, category: "Operating" },
    { description: "Compliance Software", amount: -2800, account: "Software Expense", matched: true, category: "Operating" },
    { description: "Staff Salaries", amount: -38000, account: "Salaries Expense", matched: true, category: "Payroll" },
    { description: "Advisory Fee - Institutional Client", amount: 18000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Bloomberg Terminal", amount: -2400, account: "Data Services", matched: true, category: "Operating" },
    { description: "Legal & Compliance", amount: -4500, account: "Legal Expense", matched: true, category: "Operating" },
    { description: "Advisory Fee - Family Office", amount: 35000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Conference Registration", amount: -1200, account: "Training Expense", matched: true, category: "Operating" },
    { description: "Liability Insurance", amount: -3800, account: "Insurance Expense", matched: true, category: "Operating" },
    { description: "Advisory Fee - Pension Fund", amount: 42000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Research Platform", amount: -890, account: "Data Services", matched: true, category: "Operating" },
    { description: "Travel - Investor Meetings", amount: -2100, account: "Travel Expense", matched: true, category: "Operating" },
    { description: "IT Infrastructure", amount: -1500, account: "IT Expense", matched: true, category: "Operating" },
    { description: "Advisory Fee - HNWI", amount: 28000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Office Supplies", amount: -280, account: "Office Expense", matched: true, category: "Operating" },
    { description: "Recruiting Fee", amount: -8000, account: "HR Expense", matched: true, category: "Operating" },
    { description: "Performance Fee - Q4 2024", amount: 65000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Utilities", amount: -420, account: "Utilities Expense", matched: true, category: "Operating" },
    { description: "Marketing Materials", amount: -650, account: "Marketing Expense", matched: true, category: "Marketing" },
    { description: "Custodian Fees", amount: -1800, account: "Bank Charges", matched: true, category: "Finance" },
    { description: "Audit Fees - Annual", amount: -12000, account: "Professional Fees", matched: true, category: "Operating" },
  ];

  for (let i = 0; i < clearfieldTxns.length; i++) {
    const t = clearfieldTxns[i];
    await prisma.transaction.create({
      data: {
        clientId: clearfield.id,
        date: new Date(now.getFullYear(), now.getMonth(), (i % 25) + 1),
        description: t.description,
        amount: t.amount,
        account: t.account,
        matched: t.matched,
        category: t.category,
      },
    });
  }

  // Journal entries for Clearfield
  await prisma.journalEntry.createMany({
    data: [
      {
        clientId: clearfield.id,
        date: thisMonth,
        debit: "Deferred Revenue",
        credit: "Revenue",
        amount: 12500,
        memo: "Recognize deferred revenue - Q1 management fees earned",
        status: "POSTED",
        aiReason: "Management fees received in advance in December are now earned through March 31. Recognition required per ASC 606 performance obligation completion.",
      },
      {
        clientId: clearfield.id,
        date: thisMonth,
        debit: "Compensation Expense",
        credit: "Accrued Compensation",
        amount: 15000,
        memo: "Accrue Q1 performance bonus",
        status: "POSTED",
        aiReason: "Performance bonuses accrued based on AUM growth of 12% in Q1. Consistent with prior year accrual methodology.",
      },
      {
        clientId: clearfield.id,
        date: thisMonth,
        debit: "Tax Expense",
        credit: "Income Tax Payable",
        amount: 28500,
        memo: "Q1 estimated income tax provision",
        status: "DRAFT",
        aiReason: "Estimated tax provision based on Q1 pre-tax income of $114,000 at effective rate of 25%. Final rate to be confirmed by tax team.",
      },
      {
        clientId: clearfield.id,
        date: thisMonth,
        debit: "Depreciation Expense",
        credit: "Accumulated Depreciation",
        amount: 1250,
        memo: "Monthly depreciation - office equipment",
        status: "DRAFT",
        aiReason: "Monthly straight-line depreciation on office equipment ($15,000 cost, 12-year life = $1,250/month).",
      },
      {
        clientId: clearfield.id,
        date: thisMonth,
        debit: "Interest Receivable",
        credit: "Interest Income",
        amount: 3400,
        memo: "Accrue interest on money market holdings",
        status: "DRAFT",
        aiReason: "Interest accrual on $1.7M money market balance at 2.4% annual rate = $3,400 for March.",
      },
    ],
  });

  // Documents for Clearfield (all received)
  await prisma.document.createMany({
    data: [
      { clientId: clearfield.id, name: "March Bank Statement - Operating", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 5) },
      { clientId: clearfield.id, name: "March Bank Statement - Money Market", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 5) },
      { clientId: clearfield.id, name: "Custodian Statement - March", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 7) },
      { clientId: clearfield.id, name: "AUM Schedule - Q1 2025", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 10) },
      { clientId: clearfield.id, name: "Payroll Register - March", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 7) },
    ],
  });

  // Client 3: Vertex Manufacturing Co.
  const vertex = await prisma.client.create({
    data: {
      name: "Vertex Manufacturing Co.",
      userId,
      status: "ACTIVE",
      industry: "Manufacturing",
      closeDay: 31,
      lastClose: new Date(now.getFullYear(), now.getMonth() - 1, 31),
    },
  });

  const vertexDescriptions = [
    { description: "Raw Materials - Steel", amount: -45000, account: "Inventory - Raw Materials", matched: true, category: "COGS" },
    { description: "Raw Materials - Aluminum", amount: -28000, account: "Inventory - Raw Materials", matched: true, category: "COGS" },
    { description: "Sales - Industrial Client A", amount: 85000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Direct Labor - Production", amount: -52000, account: "Direct Labor", matched: true, category: "COGS" },
    { description: "Sales - Commercial Client B", amount: 62000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Factory Overhead", amount: -18000, account: "Manufacturing Overhead", matched: true, category: "COGS" },
    { description: "Equipment Maintenance", amount: -8500, account: "Maintenance Expense", matched: true, category: "Operating" },
    { description: "Sales - Distributor Network", amount: 124000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Utilities - Factory", amount: -12000, account: "Utilities Expense", matched: true, category: "Operating" },
    { description: "Shipping and Logistics", amount: -9200, account: "Freight Expense", matched: true, category: "Operating" },
    { description: "Sales - Export Order #E-4421", amount: 98000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Quality Control Services", amount: -4500, account: "QC Expense", matched: true, category: "Operating" },
    { description: "Depreciation - Machinery", amount: -15000, account: "Depreciation Expense", matched: true, category: "Operating" },
    { description: "Administrative Salaries", amount: -35000, account: "Salaries Expense", matched: true, category: "Payroll" },
    { description: "Sales - Government Contract #G-882", amount: 156000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Property Tax - Factory", amount: -22000, account: "Property Tax", matched: true, category: "Operating" },
    { description: "Insurance - Property & Liability", amount: -6800, account: "Insurance Expense", matched: true, category: "Operating" },
    { description: "Raw Materials - Plastics", amount: -31000, account: "Inventory - Raw Materials", matched: true, category: "COGS" },
    { description: "Sales - OEM Partner", amount: 71000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Environmental Compliance Fee", amount: -3200, account: "Compliance Expense", matched: true, category: "Operating" },
    { description: "Sales - Retail Channel", amount: 44000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "R&D Supplies", amount: -7800, account: "R&D Expense", matched: true, category: "R&D" },
    { description: "Sales - International #INT-9931", amount: 89000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Warranty Reserve Adjustment", amount: -5500, account: "Warranty Expense", matched: true, category: "Operating" },
    { description: "Sales Commission", amount: -12000, account: "Sales Commission", matched: true, category: "Operating" },
    { description: "Sales - Distributor Network Q2", amount: 95000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "IT Systems - ERP License", amount: -8400, account: "Software Expense", matched: true, category: "Operating" },
    { description: "Sales - Industrial Client C", amount: 67000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Consulting - Process Improvement", amount: -15000, account: "Consulting Expense", matched: true, category: "Operating" },
    { description: "Sales - Annual Contract Renewal", amount: 210000, account: "Revenue", matched: true, category: "Revenue" },
    { description: "Raw Materials - Chemicals", amount: -19000, account: "Inventory - Raw Materials", matched: true, category: "COGS" },
    { description: "Benefits & HR", amount: -14000, account: "Benefits Expense", matched: true, category: "Payroll" },
    // 12 unmatched + 2 exceptions
    { description: "Intercompany Transfer #IC-001", amount: -125000, account: "Suspense", matched: false, category: null },
    { description: "Customer Deposit - PO #7821", amount: 50000, account: "Suspense", matched: false, category: null },
    { description: "Vendor Credit Memo - Steel Co", amount: 8200, account: "Suspense", matched: false, category: null },
    { description: "Wire Transfer - Unknown Vendor", amount: -22000, account: "Suspense", matched: false, category: null },
    { description: "ACH Return - Client #C-441", amount: -15000, account: "Suspense", matched: false, category: null },
    { description: "Refund - Overpayment Tax", amount: 12500, account: "Suspense", matched: false, category: null },
    { description: "Bank Error - Duplicate Charge", amount: -8500, account: "Suspense", matched: false, category: null },
    { description: "Intercompany Loan Draw", amount: 200000, account: "Suspense", matched: false, category: null },
    { description: "Customs Duty Refund", amount: 6800, account: "Suspense", matched: false, category: null },
    { description: "Supplier Advance Payment", amount: -35000, account: "Suspense", matched: false, category: null },
    { description: "Royalty Payment - License #L-221", amount: -18000, account: "Suspense", matched: false, category: null },
    { description: "Insurance Claim Receipt", amount: 42000, account: "Suspense", matched: false, category: null },
    // exceptions (still unmatched but flagged)
    { description: "EXCEPTION: Duplicate Entry Detected", amount: -8500, account: "Suspense", matched: false, category: "EXCEPTION" },
    { description: "EXCEPTION: Amount Exceeds Threshold", amount: -250000, account: "Suspense", matched: false, category: "EXCEPTION" },
  ];

  for (let i = 0; i < vertexDescriptions.length; i++) {
    const t = vertexDescriptions[i];
    await prisma.transaction.create({
      data: {
        clientId: vertex.id,
        date: new Date(now.getFullYear(), now.getMonth(), (i % 28) + 1),
        description: t.description,
        amount: t.amount,
        account: t.account,
        matched: t.matched,
        category: t.category,
      },
    });
  }

  // Documents for Vertex (2 received, 4 pending)
  await prisma.document.createMany({
    data: [
      { clientId: vertex.id, name: "March Bank Statement - Main", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 5) },
      { clientId: vertex.id, name: "Payroll Register - March", status: "RECEIVED", dueDate: new Date(now.getFullYear(), now.getMonth(), 7) },
      { clientId: vertex.id, name: "Inventory Valuation Report", status: "PENDING", dueDate: new Date(now.getFullYear(), now.getMonth(), 10) },
      { clientId: vertex.id, name: "Fixed Asset Schedule", status: "PENDING", dueDate: new Date(now.getFullYear(), now.getMonth(), 10) },
      { clientId: vertex.id, name: "Intercompany Reconciliation", status: "PENDING", dueDate: new Date(now.getFullYear(), now.getMonth(), 12) },
      { clientId: vertex.id, name: "Customer Aging Report", status: "PENDING", dueDate: new Date(now.getFullYear(), now.getMonth(), 12) },
    ],
  });

  return { meridian, clearfield, vertex };
}
