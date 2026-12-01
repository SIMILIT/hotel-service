import React, { useState } from "react";

const ServiceOrderForm = () => {
  const [formData, setFormData] = useState({
    serviceType: "",
    quantity: 1,
    date: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Envoyer les données de commande à l'API
    console.log("Service Order Data:", formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium">Type de service</label>
        <select
          name="serviceType"
          value={formData.serviceType}
          onChange={handleChange}
          className="w-full p-2 border rounded-lg"
          required
        >
          <option value="">Sélectionnez un service</option>
          <option value="spa">Spa</option>
          <option value="restaurant">Restaurant</option>
          <option value="room-service">Room Service</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium">Quantité</label>
        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          className="w-full p-2 border rounded-lg"
          min="1"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Date</label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="w-full p-2 border rounded-lg"
          required
        />
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700"
      >
        Commander
      </button>
    </form>
  );
};

export default ServiceOrderForm;
