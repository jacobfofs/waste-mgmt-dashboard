import React, { useState } from "react";
import ibxSites from "../data/ibxSites.json";

interface WasteLog {
  site: string;
  type: string;
  amount: number;
}

const wasteTypes = [
  "Cardboard", "Mixed Paper", "Shredding", "Plastic", "Metal", "Glass", 
  "Organics", "Bulbs & Ballasts", "Batteries", "Copper", "Tonners", 
  "Scrap Metal", "Construction & Demolition", "Wood Skids", "Hazardous", 
  "Recyclable", "General", "E-Waste"
];

const Dashboard: React.FC = () => {
  const [selectedMetro, setSelectedMetro] = useState<string | null>(null);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  const [wasteLogs, setWasteLogs] = useState<WasteLog[]>([]);

  const handleLogWaste = (site: string, type: string, amount: number) => {
    setWasteLogs([...wasteLogs, { site, type, amount }]);
  };

  // Resource conversion multipliers (example values)
  const multipliers = {
    trees: 0.02,     // per kg recycled paper
    oil: 0.5,        // liters per kg plastic recycled
    water: 10,       // liters per kg paper recycled
    landfill: 0.001  // m³ avoided per kg recycled
  };

  const calculateResources = (site: string) => {
    const logs = wasteLogs.filter(l => l.site === site);
    let trees = 0, oil = 0, water = 0, landfill = 0;

    logs.forEach(l => {
      if (l.type === "Mixed Paper" || l.type === "Cardboard") {
        trees += l.amount * multipliers.trees;
        water += l.amount * multipliers.water;
      }
      if (l.type === "Plastic") {
        oil += l.amount * multipliers.oil;
      }
      landfill += l.amount * multipliers.landfill;
    });

    return { trees, oil, water, landfill };
  };

  const resources = selectedSite ? calculateResources(selectedSite) : null;

  return (
    <div style={{ padding: "20px" }}>
      <h1>AMER Waste Management Dashboard</h1>

      {/* Metro Selection */}
      <h2>Metros</h2>
      <ul>
        {ibxSites.map(m => (
          <li key={m.metro} onClick={() => { setSelectedMetro(m.metro); setSelectedSite(null); }}>
            {m.metro}
          </li>
        ))}
      </ul>

      {/* Site Selection */}
      {selectedMetro && (
        <>
          <h2>Sites in {selectedMetro}</h2>
          <ul>
            {ibxSites.find(m => m.metro === selectedMetro)?.siteCodes.map(site => (
              <li key={site} onClick={() => setSelectedSite(site)}>
                {site}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Waste Logging */}
      {selectedSite && (
        <>
          <h2>Log Waste for {selectedSite}</h2>
          {wasteTypes.map(type => (
            <div key={type} style={{ marginBottom: "5px" }}>
              <label>{type} (kg): </label>
              <input
                type="number"
                min="0"
                onBlur={e => {
                  const val = parseFloat(e.target.value);
                  if (val > 0) handleLogWaste(selectedSite, type, val);
                }}
              />
            </div>
          ))}

          {/* Resources Saved */}
          <h2>Resources Saved at {selectedSite}</h2>
          {resources && (
            <ul>
              <li>🌳 Trees Saved: {resources.trees.toFixed(2)}</li>
              <li>🛢️ Oil Saved (L): {resources.oil.toFixed(2)}</li>
              <li>💧 Water Saved (L): {resources.water.toFixed(2)}</li>
              <li>🗑️ Landfill Space Saved (m³): {resources.landfill.toFixed(2)}</li>
            </ul>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;