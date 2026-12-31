
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://jdkxdhbsnzxpzyamlhag.supabase.co";
const SUPABASE_KEY = "sb_publishable_vVC1hLjzEqv3i6HqWw3EgA_tDL_i0Rg";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const loginForm = document.getElementById("loginForm");
const memberIdInput = document.getElementById("memberId");
const passwordInput = document.getElementById("password");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const memberId = memberIdInput.value.trim().toUpperCase();
    const password = passwordInput.value;

    loginMessage.textContent = "";

    if (!/^ODD-\d{4}$/.test(memberId)) {
        loginMessage.textContent = "Please enter a valid Member ID.";
        return;
    }

    if (!password) {
        loginMessage.textContent = "Please enter your password.";
        return;
    }

    const email = memberId === "ODD-0000"
        ? "founder@oddington.invalid"
        : `${memberId.toLowerCase()}@members.oddington.invalid`;

    loginButton.disabled = true;
    loginButton.textContent = "AUTHENTICATING...";

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            throw error;
        }

        const { data: member, error: memberError } = await supabase
            .from("members")
            .select("id, member_id, nickname, role, status")
            .eq("auth_user_id", data.user.id)
            .maybeSingle();

        if (memberError || !member || member.status !== "active") {
            await supabase.auth.signOut();
            throw new Error("Your membership is unavailable or inactive.");
        }

        loginMessage.textContent = `Welcome back, ${member.nickname}.`;

        loginButton.textContent = "LOGIN SUCCESSFUL";

    } catch (error) {
        loginMessage.textContent =
            error.message || "Login failed. Please try again.";

        loginButton.disabled = false;
        loginButton.textContent = "ENTER THE SOCIETY";
    }
});
