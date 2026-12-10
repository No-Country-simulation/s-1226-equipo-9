"""Smoke test para backend PetHealthTracker. Verifica estructura, no runtime."""

import json
import sys
from pathlib import Path

fails = 0

def check(label, cond, detail=""):
    global fails
    if cond:
        print(f"  OK   {label}")
    else:
        fails += 1
        print(f"  FAIL {label}  {detail}")

# 1. Archivos requeridos existen y no están vacíos
required = [
    "package.json",
    "tsconfig.json",
    ".env.example",
    "src/db.ts",
    "src/app.ts",
    "src/server.ts",
    "src/routes/health.ts",
]
for f in required:
    p = Path(f)
    check(f"{f} exists", p.exists() and p.stat().st_size > 20,
          "" if p.exists() else "missing")

# 2. package.json parsea y tiene las dependencias clave
try:
    pkg = json.loads(Path("package.json").read_text(encoding="utf-8"))
    for dep in ("express", "cors", "pg", "dotenv"):
        check(f"dependency {dep}", dep in pkg.get("dependencies", {}))
    for dep in ("typescript", "tsx", "@types/express"):
        check(f"devDependency {dep}", dep in pkg.get("devDependencies", {}))
    check("script dev exists", "dev" in pkg.get("scripts", {}))
except Exception as e:
    check("package.json parses", False, str(e))

# 3. tsconfig.json parsea y tiene strict
try:
    tsc = json.loads(Path("tsconfig.json").read_text(encoding="utf-8"))
    check("tsconfig strict", tsc.get("compilerOptions", {}).get("strict") is True)
    check("tsconfig include src/**/*",
          "src/**/*" in tsc.get("include", []))
except Exception as e:
    check("tsconfig.json parses", False, str(e))

# 4. .env.example tiene las variables clave
env = Path(".env.example").read_text(encoding="utf-8") if Path(".env.example").exists() else ""
for var in ("PORT=", "DATABASE_URL=", "CORS_ORIGIN="):
    check(f".env.example has {var}", var in env)

# 5. health.ts define un router con GET /
health = Path("src/routes/health.ts").read_text(encoding="utf-8") if Path("src/routes/health.ts").exists() else ""
check("health.ts imports Router", "Router" in health)
check("health.ts defines GET /", 'router.get("/"' in health or "router.get('/'" in health)
check("health.ts exports router", "export default" in health)
check("health.ts checks database", "SELECT 1" in health or "pool.query" in health)
check("health.ts returns 200 or 503",
      "200" in health and "503" in health)

# 6. app.ts configura CORS y monta /health
app = Path("src/app.ts").read_text(encoding="utf-8") if Path("src/app.ts").exists() else ""
check("app.ts uses cors", "cors" in app.lower())
check("app.ts mounts /health", '"/health"' in app or "'/health'" in app)
check("app.ts exports app", "export default" in app)
check("app.ts does NOT call listen", "app.listen" not in app or "server.listen" in app)

# 7. server.ts arranca el servidor
server = Path("src/server.ts").read_text(encoding="utf-8") if Path("src/server.ts").exists() else ""
check("server.ts calls listen", ".listen(" in server)
check("server.ts uses PORT", "PORT" in server)
check("server.ts calls testConnection", "testConnection" in server)

# 8. db.ts configura el pool
db = Path("src/db.ts").read_text(encoding="utf-8") if Path("src/db.ts").exists() else ""
check("db.ts uses Pool", "Pool" in db)
check("db.ts reads DATABASE_URL", "DATABASE_URL" in db)
check("db.ts exports testConnection", "testConnection" in db)

print()
if fails:
    print(f"SMOKE FAILED: {fails} fallo(s)")
    sys.exit(1)
print("SMOKE OK")
sys.exit(0)
