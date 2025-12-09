// src/pages/AccountsReceivablePage.js
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/client";
import Layout from "../components/Layout";

export default function AccountsReceivablePage() {
  const qc = useQueryClient();

  const { data: invoices } = useQuery(["invoices"], async () => {
    const res = await api.get("/finance/invoices");
    return res.data;
  });

  const { data: vendors } = useQuery(["vendors"], async () => {
    const res = await api.get("/finance/vendors");
    return res.data;
  });

  const { data: customers } = useQuery(["customers"], async () => {
    const res = await api.get("/finance/customers");
    return res.data;
  });

  const [invoiceForm, setInvoiceForm] = useState({
    project_id: "",
    customer_id: "",
    vendor_id: "",
    type: "AR",
    currency: "USD",
    amount: "",
    rate: 1,
  });

  const [paymentForm, setPaymentForm] = useState({
    invoice_id: "",
    amount: "",
  });

  const [vendorForm, setVendorForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [customerForm, setCustomerForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const handleInvoiceChange = (e) => {
    setInvoiceForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePaymentChange = (e) => {
    setPaymentForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleVendorChange = (e) => {
    setVendorForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCustomerChange = (e) => {
    setCustomerForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitInvoice = async (e) => {
    e.preventDefault();
    await api.post("/finance/invoices", {
      ...invoiceForm,
      amount: Number(invoiceForm.amount),
      rate: Number(invoiceForm.rate),
    });
    setInvoiceForm({
      project_id: "",
      customer_id: "",
      vendor_id: "",
      type: "AR",
      currency: "USD",
      amount: "",
      rate: 1,
    });
    qc.invalidateQueries(["invoices"]);
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    await api.post("/finance/payments", {
      invoice_id: Number(paymentForm.invoice_id),
      amount: Number(paymentForm.amount),
    });
    setPaymentForm({ invoice_id: "", amount: "" });
    qc.invalidateQueries(["invoices"]);
  };

  const submitVendor = async (e) => {
    e.preventDefault();
    await api.post("/finance/vendors", vendorForm);
    setVendorForm({ name: "", email: "", phone: "" });
    qc.invalidateQueries(["vendors"]);
  };

  const submitCustomer = async (e) => {
    e.preventDefault();
    await api.post("/finance/customers", customerForm);
    setCustomerForm({ name: "", email: "", phone: "" });
    qc.invalidateQueries(["customers"]);
  };

  return (
    <Layout>
      <h2>Accounts Receivable / Payable</h2>

      <div className="panel">
        <h3>Invoices</h3>
        {!invoices ? (
          <p>Loading...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Currency</th>
                <th>Amount</th>
                <th>Base Amount</th>
                <th>Status</th>
                <th>Issue</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.id}</td>
                  <td>{inv.type}</td>
                  <td>{inv.currency}</td>
                  <td>{inv.amount}</td>
                  <td>{inv.amount_base}</td>
                  <td>{inv.status}</td>
                  <td>{inv.issue_date}</td>
                  <td>{inv.due_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Create Invoice</h3>
          <form onSubmit={submitInvoice} className="form">
            <label>
              Project ID (optional)
              <input
                name="project_id"
                value={invoiceForm.project_id}
                onChange={handleInvoiceChange}
              />
            </label>
            <label>
              Customer ID (optional)
              <input
                name="customer_id"
                value={invoiceForm.customer_id}
                onChange={handleInvoiceChange}
              />
            </label>
            <label>
              Vendor ID (optional)
              <input
                name="vendor_id"
                value={invoiceForm.vendor_id}
                onChange={handleInvoiceChange}
              />
            </label>
            <label>
              Type
              <select
                name="type"
                value={invoiceForm.type}
                onChange={handleInvoiceChange}
              >
                <option value="AR">Accounts Receivable (AR)</option>
                <option value="AP">Accounts Payable (AP)</option>
              </select>
            </label>
            <label>
              Currency
              <input
                name="currency"
                value={invoiceForm.currency}
                onChange={handleInvoiceChange}
              />
            </label>
            <label>
              Amount
              <input
                name="amount"
                type="number"
                value={invoiceForm.amount}
                onChange={handleInvoiceChange}
                required
              />
            </label>
            <label>
              Exchange Rate
              <input
                name="rate"
                type="number"
                step="0.01"
                value={invoiceForm.rate}
                onChange={handleInvoiceChange}
                required
              />
            </label>
            <button className="btn-primary" type="submit">
              Create Invoice
            </button>
          </form>
        </div>

        <div className="panel">
          <h3>Record Payment</h3>
          <form onSubmit={submitPayment} className="form">
            <label>
              Invoice ID
              <input
                name="invoice_id"
                value={paymentForm.invoice_id}
                onChange={handlePaymentChange}
                required
              />
            </label>
            <label>
              Amount
              <input
                name="amount"
                type="number"
                value={paymentForm.amount}
                onChange={handlePaymentChange}
                required
              />
            </label>
            <button className="btn-primary" type="submit">
              Record Payment
            </button>
          </form>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Vendors</h3>
          {!vendors ? (
            <p>Loading...</p>
          ) : (
            <>
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v) => (
                    <tr key={v.id}>
                      <td>{v.id}</td>
                      <td>{v.name}</td>
                      <td>{v.email}</td>
                      <td>{v.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <form onSubmit={submitVendor} className="form">
                <h4>Add Vendor</h4>
                <label>
                  Name
                  <input
                    name="name"
                    value={vendorForm.name}
                    onChange={handleVendorChange}
                    required
                  />
                </label>
                <label>
                  Email
                  <input
                    name="email"
                    value={vendorForm.email}
                    onChange={handleVendorChange}
                    required
                  />
                </label>
                <label>
                  Phone
                  <input
                    name="phone"
                    value={vendorForm.phone}
                    onChange={handleVendorChange}
                    required
                  />
                </label>
                <button className="btn-primary" type="submit">
                  Add Vendor
                </button>
              </form>
            </>
          )}
        </div>

        <div className="panel">
          <h3>Customers</h3>
          {!customers ? (
            <p>Loading...</p>
          ) : (
            <>
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <form onSubmit={submitCustomer} className="form">
                <h4>Add Customer</h4>
                <label>
                  Name
                  <input
                    name="name"
                    value={customerForm.name}
                    onChange={handleCustomerChange}
                    required
                  />
                </label>
                <label>
                  Email
                  <input
                    name="email"
                    value={customerForm.email}
                    onChange={handleCustomerChange}
                    required
                  />
                </label>
                <label>
                  Phone
                  <input
                    name="phone"
                    value={customerForm.phone}
                    onChange={handleCustomerChange}
                    required
                  />
                </label>
                <button className="btn-primary" type="submit">
                  Add Customer
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
