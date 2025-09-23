import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

function App() {
  const [description, setDescription] = useState("");
  const [montant, setMontant] = useState("");
  const [type, setType] = useState("depense");
  const [transactions, setTransactions] = useState({ revenus: [], depenses: [] });
  const [solde, setSolde] = useState({ totalRevenus: 0, totalDepenses: 0, solde: 0 });
  const API = "http://localhost:4000";

  const fetchData = async () => {
    try {
      const [sRes, tRes] = await Promise.all([
        axios.get(`${API}/solde`),
        axios.get(`${API}/transactions`)
      ]);
      setSolde(sRes.data);
      setTransactions(tRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const addTransaction = async () => {
    if (!description || montant === "") return alert("Description et montant requis");
    try {
      await axios.post(`${API}/${type}`, { description, montant: parseFloat(montant) });
      setDescription(""); setMontant("");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'ajout");
    }
  };

  // données PieChart
  const group = {};
  (transactions.depenses || []).forEach(d => {
    group[d.description] = (group[d.description] || 0) + Number(d.montant);
  });
  const pieLabels = Object.keys(group);
  const pieValues = Object.values(group);

  const pieData = {
    labels: pieLabels,
    datasets: [{
      label: 'Dépenses',
      data: pieValues,
      backgroundColor: ['#FF6384','#36A2EB','#FFCE56','#4CAF50','#9966FF','#FF9F40']
    }]
  };

  const barData = {
    labels: ['Revenus','Dépenses'],
    datasets: [{
      label: 'Montant (€)',
      data: [solde.totalRevenus || 0, solde.totalDepenses || 0],
      backgroundColor: ['#36A2EB','#FF6384']
    }]
  };

  const cardStyle = {
    background: "#fff",
    borderRadius: 12,
    padding: 20,
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    marginBottom: 30
  };

  const inputStyle = {
    padding: "10px 15px",
    borderRadius: 8,
    border: "1px solid #ccc",
    marginRight: 10,
    minWidth: 120
  };

  const buttonStyle = {
    padding: "10px 20px",
    borderRadius: 8,
    border: "none",
    background: "#36A2EB",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer"
  };

  return (
    <div style={{ padding: 40, fontFamily: 'Arial, sans-serif', background: '#f5f5f5', minHeight: '100vh' }}>
      <h1 style={{ textAlign: 'center', marginBottom: 40 }}>💰 Gestion du Budget</h1>

      {/* Solde */}
      <div style={cardStyle}>
        <h2>Solde actuel : <span style={{ color: solde.solde >= 0 ? "green" : "red" }}>{solde.solde} €</span></h2>
        <p>Revenus : {solde.totalRevenus} € | Dépenses : {solde.totalDepenses} €</p>
      </div>

      {/* Formulaire */}
      <div style={cardStyle}>
        <h3>Ajouter une transaction</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', marginTop: 10 }}>
          <input style={inputStyle} placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
          <input style={inputStyle} type="number" placeholder="Montant" value={montant} onChange={e=>setMontant(e.target.value)} />
          <select style={inputStyle} value={type} onChange={e=>setType(e.target.value)}>
            <option value="revenu">Revenu</option>
            <option value="depense">Dépense</option>
          </select>
          <button style={buttonStyle} onClick={addTransaction}>Ajouter</button>
        </div>
      </div>

      {/* Graphiques */}
      <div style={{ display: 'flex', flexWrap:'wrap', gap:'40px' }}>
        <div style={{ ...cardStyle, flex:1, minWidth: 300 }}>
          <h3>Dépenses par description</h3>
          <Pie data={pieData} />
        </div>
        <div style={{ ...cardStyle, flex:1, minWidth: 300 }}>
          <h3>Revenus vs Dépenses</h3>
          <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false }, title: { display: true, text: 'Revenus vs Dépenses' } } }} />
        </div>
      </div>

      {/* Liste Transactions */}
      <div style={{ ...cardStyle }}>
        <h3>Transactions récentes</h3>
        <div style={{ display:'flex', gap:'50px', flexWrap:'wrap' }}>
          <div>
            <h4>Revenus</h4>
            <ul>{(transactions.revenus||[]).map(r => <li key={r.id}>{r.description} — {r.montant} €</li>)}</ul>
          </div>
          <div>
            <h4>Dépenses</h4>
            <ul>{(transactions.depenses||[]).map(d => <li key={d.id}>{d.description} — {d.montant} €</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
