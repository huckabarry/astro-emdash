import sqlite3, sys, json
db=sqlite3.connect(sys.argv[1])
db.row_factory=sqlite3.Row
slugs=["bluesky","checkins","tracks","albums","books","movies","shows"]
rows=[]
for slug in slugs:
    c=dict(db.execute("SELECT * FROM _emdash_collections WHERE slug=?",(slug,)).fetchone())
    fields=[dict(r) for r in db.execute("SELECT * FROM _emdash_fields WHERE collection_id=? ORDER BY sort_order",(c["id"],))]
    assert c["routable"]==0 and len(fields)>5
    names=[r["name"] for r in db.execute("PRAGMA table_info(ec_"+slug+")")]
    assert all(f["slug"] in names for f in fields)
    ddl=[dict(r) for r in db.execute("SELECT name,type,sql FROM sqlite_master WHERE (tbl_name=? OR name=?) AND sql IS NOT NULL ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END,name",("ec_"+slug,"ec_"+slug))]
    # Only the native collection's own objects, not any core tables or content.
    rows.append({"collection":c,"fields":fields,"ddl":ddl})
assert db.execute("PRAGMA integrity_check").fetchone()[0]=="ok"
print("PERSONAL_COLLECTION_SCHEMA="+json.dumps(rows,separators=(",",":")))
