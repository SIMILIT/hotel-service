import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import UserProfile from "../components/UserProfile";

const Profile = () => {
  return (
    <div>
      <Header />
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-center">Profil</h1>
        <UserProfile />
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
