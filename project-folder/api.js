/**
 * MusaleM License Management - API Service
 * Supabase Ready Integration Layer
 * Developer: Mustafa Shaheen
 */

// ======================================================
// 🔐 SUPABASE CONFIG (ADD YOUR KEYS HERE)
// ======================================================

const SUPABASE_URL = "https://nhwwaouwrblydqgpdkbh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5od3dhb3V3cmJseWRxZ3Bka2JoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExMjk2NjcsImV4cCI6MjA5NjcwNTY2N30.FQAmlrGCq09MrXn-nDgXGQ76zAXqTX9rm6C2F6RoUs0";

// Toggle Mode
const isDemoMode = true; // change to false when going live

// Common headers for Supabase
const supabaseHeaders = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json"
};

// ======================================================
// 📦 LOCAL DEMO STATE (used when isDemoMode = true)
// ======================================================

let licenses = []; // fallback mock storage

// ======================================================
// 📥 GET CUSTOMERS
// ======================================================

async function getCustomers() {

    if (isDemoMode) {
        return Promise.resolve(licenses);
    }

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/customers?select=*`,
            {
                method: "GET",
                headers: supabaseHeaders
            }
        );

        return await response.json();

    } catch (error) {
        console.error("Error fetching customers:", error);
        return [];
    }
}

// ======================================================
// ➕ CREATE CUSTOMER
// ======================================================

async function createCustomer(data) {

    if (isDemoMode) {
        licenses.push(data);
        return Promise.resolve(data);
    }

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/customers`,
            {
                method: "POST",
                headers: {
                    ...supabaseHeaders,
                    Prefer: "return=representation"
                },
                body: JSON.stringify(data)
            }
        );

        return await response.json();

    } catch (error) {
        console.error("Error creating customer:", error);
        return null;
    }
}

// ======================================================
// ✏️ UPDATE CUSTOMER
// ======================================================

async function updateCustomer(id, data) {

    if (isDemoMode) {
        const index = licenses.findIndex(x => x.id === id);
        if (index !== -1) licenses[index] = { ...licenses[index], ...data };
        return Promise.resolve(true);
    }

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/customers?id=eq.${id}`,
            {
                method: "PATCH",
                headers: supabaseHeaders,
                body: JSON.stringify(data)
            }
        );

        return response.ok;

    } catch (error) {
        console.error("Error updating customer:", error);
        return false;
    }
}

// ======================================================
// ❌ DELETE CUSTOMER
// ======================================================

async function deleteCustomer(id) {

    if (isDemoMode) {
        licenses = licenses.filter(x => x.id !== id);
        return Promise.resolve(true);
    }

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/customers?id=eq.${id}`,
            {
                method: "DELETE",
                headers: supabaseHeaders
            }
        );

        return response.ok;

    } catch (error) {
        console.error("Error deleting customer:", error);
        return false;
    }
}