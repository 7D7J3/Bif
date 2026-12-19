describe("Authentification", () => {
  it("redirige un visiteur non connecté vers /login", () => {
    cy.visit("/");
    cy.location("pathname").should("eq", "/login");
  });

  it("protège la page admin", () => {
    cy.visit("/admin");
    cy.location("pathname").should("eq", "/login");
  });

  it("refuse un mot de passe trop court", () => {
    cy.visit("/login");
    cy.get("input[name=email]").type("eleve@example.com");
    cy.get("input[name=password]").type("123");
    cy.contains("button", "Entrer").click();
    cy.get("[role=alert]").should("contain", "au moins 8 caractères");
  });

  it("bascule entre connexion et inscription", () => {
    cy.visit("/login");
    cy.get("input[name=full_name]").should("not.exist");
    cy.contains("[role=tab]", "Inscription").click();
    cy.get("input[name=full_name]").should("exist");
  });

  it("affiche une erreur si les identifiants sont faux", () => {
    cy.intercept("POST", "**/auth/v1/token*", {
      statusCode: 400,
      body: { error: "invalid_grant", error_description: "Invalid login credentials" },
    });
    cy.visit("/login");
    cy.get("input[name=email]").type("eleve@example.com");
    cy.get("input[name=password]").type("motdepasse123");
    cy.contains("button", "Entrer").click();
    cy.get("[role=alert]").should("contain", "incorrect");
  });
});
