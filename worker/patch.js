const fs = require('fs');

const p = 'd:/Project AI Anti/17. SMS/src/components/admin/ModulKeuangan.tsx';
let code = fs.readFileSync(p, 'utf-8');

// Replace imports
code = code.replace(/import\s*\{\s*mockFinanceEvents,\s*mockIncomeItems,\s*mockExpenseItems,\s*\}\s*from\s*'..\/..\/data\/mockData';/, "import { api } from '../../api';");

// Replace state
const statePattern = /\/\/ Persistence with LocalStorage[\s\S]*?\}, \[expenses\]\);/;
const newState = `  const [events, setEvents] = useState<FinanceEvent[]>([]);
  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  useEffect(() => {
    async function loadFinanceData() {
      try {
        const [evData, inData, exData] = await Promise.all([
          api.get<FinanceEvent[]>('/api/finance_events'),
          api.get<IncomeItem[]>('/api/income_items'),
          api.get<ExpenseItem[]>('/api/expense_items')
        ]);
        setEvents(evData);
        setIncomes(inData);
        setExpenses(exData);
      } catch (e) {
        console.error(e);
      }
    }
    loadFinanceData();
  }, []);`;
code = code.replace(statePattern, newState);

// Patch handleCreateEvent
code = code.replace(/const handleCreateEvent = \(e: React.FormEvent\) => \{/, "const handleCreateEvent = async (e: React.FormEvent) => {");
code = code.replace(/setEvents\(\(prev\) => \[newEv, \.\.\.prev\]\);/, "await api.post('/api/finance_events', newEv); setEvents((prev) => [newEv, ...prev]);");

// Patch handleDeleteEvent
code = code.replace(/const handleDeleteEvent = \(eventId: string, e: React.MouseEvent\) => \{/, "const handleDeleteEvent = async (eventId: string, e: React.MouseEvent) => {");
code = code.replace(/if \(confirm\('Hapus acara keuangan ini dan seluruh catatan RAB-nya\?'\)\) \{/, "if (confirm('Hapus acara keuangan ini dan seluruh catatan RAB-nya?')) {\n      await api.delete(`/api/finance_events/${eventId}`);");

// Patch handleAddIncomeItem
code = code.replace(/const handleAddIncomeItem = \(e: React.FormEvent\) => \{/, "const handleAddIncomeItem = async (e: React.FormEvent) => {");
code = code.replace(/setIncomes\(\(prev\) => \[\.\.\.prev, newItem\]\);/, "await api.post('/api/income_items', newItem); setIncomes((prev) => [...prev, newItem]);");

// Patch handleSaveIncomeEdit
code = code.replace(/const handleSaveIncomeEdit = \(id: string\) => \{/, "const handleSaveIncomeEdit = async (id: string) => {");
code = code.replace(/setIncomes\(\(prev\) =>\n\s*prev\.map\(\(i\) => \{/, `const target = incomes.find(i => i.id === id);
    if(target) {
      const updatedQty = editIncomeForm.qty !== undefined ? Number(editIncomeForm.qty) : target.qty;
      const updatedHarga = editIncomeForm.harga_satuan !== undefined ? Number(editIncomeForm.harga_satuan) : target.harga_satuan;
      const updatedItem = { ...target, ...editIncomeForm, qty: updatedQty, harga_satuan: updatedHarga, jumlah: updatedQty * updatedHarga };
      await api.put(\`/api/income_items/\${id}\`, updatedItem);
    }
    setIncomes((prev) =>
      prev.map((i) => {`);

// Patch handleDeleteIncomeItem
code = code.replace(/const handleDeleteIncomeItem = \(id: string\) => \{/, "const handleDeleteIncomeItem = async (id: string) => {");
code = code.replace(/if \(confirm\('Hapus baris pemasukan ini\?'\)\) \{/, "if (confirm('Hapus baris pemasukan ini?')) {\n      await api.delete(`/api/income_items/${id}`);");

// Patch handleAddExpenseItem
code = code.replace(/const handleAddExpenseItem = \(e: React.FormEvent\) => \{/, "const handleAddExpenseItem = async (e: React.FormEvent) => {");
code = code.replace(/setExpenses\(\(prev\) => \[\.\.\.prev, newItem\]\);/, "await api.post('/api/expense_items', newItem); setExpenses((prev) => [...prev, newItem]);");

// Patch handleSaveExpenseEdit
code = code.replace(/const handleSaveExpenseEdit = \(id: string\) => \{/, "const handleSaveExpenseEdit = async (id: string) => {");
code = code.replace(/setExpenses\(\(prev\) =>\n\s*prev\.map\(\(e\) => \{/, `const target = expenses.find(e => e.id === id);
    if(target) {
      const updatedQty = editExpenseForm.qty !== undefined ? Number(editExpenseForm.qty) : target.qty;
      const updatedHarga = editExpenseForm.harga_satuan !== undefined ? Number(editExpenseForm.harga_satuan) : target.harga_satuan;
      const updatedItem = { ...target, ...editExpenseForm, qty: updatedQty, harga_satuan: updatedHarga, jumlah: updatedQty * updatedHarga };
      await api.put(\`/api/expense_items/\${id}\`, updatedItem);
    }
    setExpenses((prev) =>
      prev.map((e) => {`);

// Patch handleDeleteExpenseItem
code = code.replace(/const handleDeleteExpenseItem = \(id: string\) => \{/, "const handleDeleteExpenseItem = async (id: string) => {");
code = code.replace(/if \(confirm\('Hapus baris pengeluaran ini\?'\)\) \{/, "if (confirm('Hapus baris pengeluaran ini?')) {\n      await api.delete(`/api/expense_items/${id}`);");

// Patch handleSaveDriveLink
code = code.replace(/const handleSaveDriveLink = \(e: React.FormEvent\) => \{/, "const handleSaveDriveLink = async (e: React.FormEvent) => {");
code = code.replace(/setIncomes\(\(prev\) =>/, "await api.put(`/api/income_items/${itemId}`, { ...(incomes.find(i=>i.id===itemId)), link_bukti: newLink });\n      setIncomes((prev) =>");
code = code.replace(/setExpenses\(\(prev\) =>/, "await api.put(`/api/expense_items/${itemId}`, { ...(expenses.find(e=>e.id===itemId)), link_bukti: newLink });\n      setExpenses((prev) =>");

// Patch handleRemoveDriveLink
code = code.replace(/const handleRemoveDriveLink = \(type: 'income' \| 'expense', itemId: string\) => \{/, "const handleRemoveDriveLink = async (type: 'income' | 'expense', itemId: string) => {");
code = code.replace(/if \(type === 'income'\) \{/, "if (type === 'income') {\n        await api.put(`/api/income_items/${itemId}`, { ...(incomes.find(i=>i.id===itemId)), link_bukti: '' });");
code = code.replace(/\} else \{\n\s*setExpenses\(\(prev\) =>/, "} else {\n        await api.put(`/api/expense_items/${itemId}`, { ...(expenses.find(e=>e.id===itemId)), link_bukti: '' });\n        setExpenses((prev) =>");

fs.writeFileSync(p, code);
console.log('ModulKeuangan patched successfully!');
