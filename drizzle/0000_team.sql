CREATE TABLE companies (id TEXT PRIMARY KEY, name TEXT NOT NULL, owner_id TEXT NOT NULL, ledger TEXT NOT NULL DEFAULT '{}');
--> statement-breakpoint
CREATE TABLE members (company_id TEXT NOT NULL REFERENCES companies(id), email TEXT NOT NULL, user_id TEXT, role TEXT NOT NULL, permissions TEXT NOT NULL, PRIMARY KEY(company_id,email));
