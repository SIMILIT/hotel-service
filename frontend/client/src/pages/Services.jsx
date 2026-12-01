import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ServiceOrderForm from "../components/ServiceOrderForm";

const Services = () => {
  return (
    <div>
      <Header />
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-center">
          Commander des services
        </h1>
        <ServiceOrderForm />
      </div>
      <Footer />
    </div>
  );
};

export default Services;
