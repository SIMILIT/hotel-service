import React, { useState } from "react";

const UserManagement = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      nom: "Ali Benomar",
      email: "ali@example.com",
      role: "Administrateur",
    },
    {
      id: 2,
      nom: "Fatima Zahra",
      email: "fatima@example.com",
      role: "Réceptionniste",
    },
  ]);

  const [form, setForm] = useState({
    id: null,
    nom: "",
    email: "",
    role: "Réceptionniste",
  });
  const [isEditing, setIsEditing] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleAddOrUpdate = () => {
    if (isEditing) {
      setUsers(users.map((user) => (user.id === form.id ? form : user)));
    } else {
      setUsers([...users, { ...form, id: Date.now() }]);
    }
    resetForm();
  };

  const handleEdit = (id) => {
    const user = users.find((user) => user.id === id);
    setForm(user);
    setIsEditing(true);
  };

  const handleDelete = (id) => {
    setUsers(users.filter((user) => user.id !== id));
  };

  const resetForm = () => {
    setForm({ id: null, nom: "", email: "", role: "Réceptionniste" });
    setIsEditing(false);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-8">
        Gestion des Utilisateurs
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Liste des Utilisateurs */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Liste des Utilisateurs</h2>
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="p-4 border rounded-lg bg-gray-50 hover:bg-gray-100"
              >
                <h3 className="font-bold text-lg">{user.nom}</h3>
                <p>
                  Email : <span className="font-medium">{user.email}</span>
                </p>
                <p>
                  Rôle : <span className="font-medium">{user.role}</span>
                </p>
                <div className="mt-4 flex space-x-2">
                  <button
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                    onClick={() => handleEdit(user.id)}
                  >
                    Modifier
                  </button>
                  <button
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    onClick={() => handleDelete(user.id)}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formulaire d'Ajout/Modification */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            {isEditing ? "Modifier un Utilisateur" : "Ajouter un Utilisateur"}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddOrUpdate();
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium mb-1">Nom</label>
              <input
                type="text"
                name="nom"
                value={form.nom}
                onChange={handleInputChange}
                className="w-full p-2 border rounded-lg"
                placeholder="Nom de l'utilisateur"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleInputChange}
                className="w-full p-2 border rounded-lg"
                placeholder="Email de l'utilisateur"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Rôle</label>
              <select
                name="role"
                value={form.role}
                onChange={handleInputChange}
                className="w-full p-2 border rounded-lg"
              >
                <option value="Réceptionniste">Réceptionniste</option>
                <option value="Administrateur">Administrateur</option>
              </select>
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                {isEditing ? "Modifier l'Utilisateur" : "Ajouter l'Utilisateur"}
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full px-4 py-2 bg-gray-300 text-black rounded-lg hover:bg-gray-400"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
