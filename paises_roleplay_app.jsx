import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { Eye, EyeOff, Plus, Minus, Download } from "lucide-react";

const ideologiesList = [
  { name: "Absolutismo", icon: "👑" },
  { name: "Monarquía Constitucional", icon: "🏛️" },
  { name: "Conservadurismo", icon: "🛡️" },
  { name: "Liberalismo", icon: "⚖️" },
  { name: "Republicanismo", icon: "🗳️" },
  { name: "Nacionalismo", icon: "🦅" },
  { name: "Imperialismo", icon: "🌍" },
  { name: "Federalismo", icon: "🏴" },
  { name: "Centralismo", icon: "🏰" },
  { name: "Socialismo Utópico", icon: "🔴" },
  { name: "Comunismo", icon: "☭" },
  { name: "Anarquismo", icon: "🅰️" },
  { name: "Tradicionalismo", icon: "📜" },
  { name: "Teocracia", icon: "✝️" },
  { name: "Militarismo", icon: "⚔️" },
];

const techLevels = ["Innovadora", "Moderna", "Contemporánea", "Antigua", "Desfasada"];

export default function PaisesRoleplay() {
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("users") || "{}"));
  const [currentUser, setCurrentUser] = useState(localStorage.getItem("currentUser") || null);
  const [showPassword, setShowPassword] = useState(false);
  const [authData, setAuthData] = useState({ username: "", password: "" });

  const [country, setCountry] = useState(() => {
    if (!currentUser) return null;
    return JSON.parse(localStorage.getItem("country_" + currentUser)) || null;
  });

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser && country) {
      localStorage.setItem("country_" + currentUser, JSON.stringify(country));
    }
  }, [country, currentUser]);

  const register = () => {
    if (!authData.username || !authData.password) return;
    if (users[authData.username]) return alert("Usuario ya existe");
    const newUsers = { ...users, [authData.username]: authData.password };
    setUsers(newUsers);
    alert("Registrado correctamente");
  };

  const login = () => {
    if (users[authData.username] === authData.password) {
      setCurrentUser(authData.username);
      localStorage.setItem("currentUser", authData.username);
      const saved = JSON.parse(localStorage.getItem("country_" + authData.username));
      setCountry(saved || {
        name: "",
        flag: "",
        lore: "",
        tech: "Moderna",
        stats: { Economía: 50, Ejército: 50, Estabilidad: 50, Industria: 50 },
        ideologies: ideologiesList.map(i => ({ ...i, value: 0, custom: "" }))
      });
    } else {
      alert("Credenciales incorrectas");
    }
  };

  const updateIdeology = (index, value) => {
    const total = country.ideologies.reduce((sum, i) => sum + i.value, 0);
    const diff = value - country.ideologies[index].value;
    if (total + diff > 100) return;
    const updated = [...country.ideologies];
    updated[index].value = value;
    setCountry({ ...country, ideologies: updated });
  };

  const exportData = () => {
    window.print();
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1526401485004-2fda9f6aee0e')] bg-cover">
        <Card className="p-10 bg-white/90 rounded-2xl shadow-2xl w-[500px]">
          <h1 className="text-4xl font-bold text-center mb-6" style={{ fontFamily: "Times New Roman" }}>
            Países Roleplay
          </h1>
          <Input placeholder="Nombre de usuario" className="mb-3 text-lg" onChange={e => setAuthData({ ...authData, username: e.target.value })} />
          <div className="relative mb-3">
            <Input type={showPassword ? "text" : "password"} placeholder="Contraseña" className="text-lg" onChange={e => setAuthData({ ...authData, password: e.target.value })} />
            <Button type="button" size="icon" variant="ghost" className="absolute right-2 top-1" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </Button>
          </div>
          <div className="flex justify-between gap-4">
            <Button onClick={register} className="w-full">Registrarse</Button>
            <Button onClick={login} className="w-full">Iniciar Sesión</Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!country) return null;

  return (
    <div className="min-h-screen p-10 bg-[#f4f1e6]" style={{ fontFamily: "Times New Roman", fontSize: "18px" }}>
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-6xl font-bold text-center mb-8">
        {country.name || "Nombre del País"}
      </motion.h1>

      <Card className="p-6 mb-6 rounded-2xl shadow-lg bg-white">
        <CardContent>
          <Input placeholder="Nombre del País" className="mb-4 text-2xl" onChange={e => setCountry({ ...country, name: e.target.value })} />
          <Input type="file" className="mb-4" onChange={e => {
            const reader = new FileReader();
            reader.onload = () => setCountry({ ...country, flag: reader.result });
            reader.readAsDataURL(e.target.files[0]);
          }} />
          {country.flag && <img src={country.flag} alt="flag" className="w-48 mb-4" />}

          <h2 className="text-3xl font-bold mb-2">🧬 Nivel Tecnológico</h2>
          <select className="border p-2 text-lg" value={country.tech} onChange={e => setCountry({ ...country, tech: e.target.value })}>
            {techLevels.map(t => <option key={t}>{t}</option>)}
          </select>
        </CardContent>
      </Card>

      <Card className="p-6 mb-6 bg-white rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold mb-4">📊 Ideologías</h2>
        <PieChart width={500} height={400}>
          <Pie data={country.ideologies} dataKey="value" nameKey="name" outerRadius={150} label>
            {country.ideologies.map((entry, index) => (
              <Cell key={`cell-${index}`} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>

        {country.ideologies.map((ideo, i) => (
          <div key={i} className="border p-3 my-2 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-xl">{ideo.icon} {ideo.name}</span>
              <Input type="number" value={ideo.value} min={0} max={100} className="w-24" onChange={e => updateIdeology(i, parseInt(e.target.value) || 0)} />
            </div>
            <Textarea placeholder="Personalización de esta ideología" className="mt-2" value={ideo.custom} onChange={e => {
              const updated = [...country.ideologies];
              updated[i].custom = e.target.value;
              setCountry({ ...country, ideologies: updated });
            }} />
          </div>
        ))}
      </Card>

      <Card className="p-6 mb-6 bg-white rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold mb-4">📈 Stats</h2>
        {Object.keys(country.stats).map(stat => (
          <div key={stat} className="flex items-center gap-4 mb-3">
            <span className="w-40">{stat}</span>
            <Button size="icon" onClick={() => setCountry({ ...country, stats: { ...country.stats, [stat]: country.stats[stat] - 1 } })}><Minus size={16} /></Button>
            <span>{country.stats[stat]}</span>
            <Button size="icon" onClick={() => setCountry({ ...country, stats: { ...country.stats, [stat]: country.stats[stat] + 1 } })}><Plus size={16} /></Button>
          </div>
        ))}
      </Card>

      <Card className="p-6 mb-6 bg-white rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold mb-4">📜 Lore</h2>
        <Textarea className="min-h-[300px] text-lg" value={country.lore} onChange={e => setCountry({ ...country, lore: e.target.value })} />
      </Card>

      <div className="text-center">
        <Button onClick={exportData} className="text-lg px-6 py-3">
          <Download className="mr-2" /> Exportar Ficha
        </Button>
      </div>
    </div>
  );
}
