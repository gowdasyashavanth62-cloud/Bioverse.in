"""Mocked-Supabase fixtures for the Patch 3 harness.
EVERYTHING here is fake test data served from Playwright route interception.
No real Supabase project is contacted. Results from this fixture are
'mocked-data browser checks', not real-data tests."""
import json, re
from urllib.parse import urlparse, parse_qs, unquote

BASE = "https://fixture.test"          # baked into the bundle at build time (see README)
USER_ID = "11111111-1111-4111-8111-111111111111"
SESSION = {"access_token": "fixture-token", "refresh_token": "x", "expires_in": 3600,
           "user": {"id": USER_ID, "email": "student@example.test"}}
PROFILE = {"id": USER_ID, "email": "student@example.test", "full_name": "Test Student", "role": "student",
           "xp": 2750, "streak": 12, "class": "1st PU", "subscription_plan": "free", "phone": "9000000000",
           "created_at": "2026-01-10T09:00:00Z", "last_active_at": "2026-12-08T09:00:00Z"}

def uid(n): return f"00000000-0000-4000-8000-{n:012d}"
U1, U2, U3 = uid(1), uid(2), uid(3)
C = {i: uid(100 + i) for i in range(1, 6)}
def chap(i, unit, name, order): return {"id": C[i], "unit_id": unit, "chapter_name": name, "order_number": order}
CHAPTERS = [chap(1, U1, "The Living World", 1), chap(2, U1, "Biological Classification", 2),
            chap(3, U2, "Cell: The Unit of Life", 1), chap(4, U3, "Molecular Basis of Inheritance", 1),
            chap(5, U3, "Human Health and Disease", 2)]
UNITS = [
 {"id": U1, "name": "Unit I – Diversity in the Living World", "level": "1st PU", "icon": "🌱", "order_number": 1},
 {"id": U2, "name": "Unit III – Cell: Structure and Functions", "level": "1st PU", "icon": "🔬", "order_number": 2},
 {"id": U3, "name": "Unit VII – Genetics and Evolution", "level": "2nd PU", "icon": "🧬", "order_number": 1}]
def units_with_chapters(level=None):
    out = []
    for u in UNITS:
        if level and u["level"] != level: continue
        out.append({**u, "chapters": [c for c in CHAPTERS if c["unit_id"] == u["id"]]})
    return out

STEMS = [
 ("Which of the following amino acids is coded by a single codon?", ["Phenylalanine", "Tryptophan", "Valine", "Tyrosine"], "B", "KCET", "Easy"),
 ("In prokaryotes, transcription of DNA is initiated with the help of", ["Elongation factor", "Termination factor", "Rho factor", "Sigma factor"], "D", "KCET", "Medium"),
 ("A mature mRNA consists of 900 bases without any stop codon. How many amino acids does it code for?", ["299", "450", "900", "300"], "D", "NEET", "Medium"),
 ("The functional unit of the kidney is", ["Neuron", "Nephron", "Axon", "Glomerulus"], "B", "PU", "Easy"),
 ("Which organelle is the powerhouse of the cell?", ["Nucleus", "Mitochondria", "Ribosome", "Golgi body"], "B", "PU", "Easy"),
 ("Restriction endonucleases are known as", ["DNA ligase", "Molecular scissors", "Polymerase", "Helicase"], "B", "NEET", "Hard")]
def question_rows(chapter_id=None):
    rows = []
    for i, (q, opts, ans, ex, df) in enumerate(STEMS):
        cid = C[(i % 5) + 1]
        rows.append({"id": uid(200 + i), "chapter_id": cid, "question": q, "option_a": opts[0], "option_b": opts[1],
                     "option_c": opts[2], "option_d": opts[3], "exam_type": ex, "difficulty": df,
                     "year": "2019" if ex == "KCET" else None, "created_at": f"2026-11-0{i+1}T09:00:00Z",
                     "chapters": {"chapter_name": next(c["chapter_name"] for c in CHAPTERS if c["id"] == cid)}})
    if chapter_id: rows = [r for r in rows if r["chapter_id"] == chapter_id] or rows[:3]
    return rows
ANSWERS = {uid(200 + i): {"correct_answer": a, "explanation": "Fixture explanation for question %d." % (i + 1)} for i, (_, _, a, _, _) in enumerate(STEMS)}

VIDEOS = [{"id": uid(300 + i), "chapter_id": C[1], "title": t, "youtube_url": f"https://www.youtube.com/watch?v={yt}", "duration": d,
           "description": "Fixture description for the video.", "is_published": True, "view_count": 10 * (i + 1), "chapters": {"chapter_name": "The Living World"}}
          for i, (t, yt, d) in enumerate([("Introduction to the Living World", "URUJD5NEXC8", "18:32"), ("Taxonomy basics", "g78utcLQrJ4", "22:14")])]
NOTES = [{"id": uid(400 + i), "chapter_id": C[1], "title": t, "pdf_url": f"{C[1]}/n{i}.pdf", "note_type": "PDF", "is_published": True,
          "download_count": 5 * i, "chapters": {"chapter_name": "The Living World"}} for i, t in enumerate(["Living World – complete notes", "Quick revision sheet"])]
TESTS = [{"id": uid(500), "chapter_id": C[1], "title": "The Living World – Chapter Test", "test_type": "Chapter", "total_questions": 3,
          "time_limit": 10, "difficulty": "Medium", "is_published": True, "is_premium": False, "attempt_count": 4,
          "chapters": {"chapter_name": "The Living World"}},
         {"id": uid(501), "chapter_id": C[3], "title": "KCET Mock Test 1", "test_type": "Mock", "total_questions": 3, "time_limit": 20,
          "difficulty": "Hard", "is_published": True, "is_premium": True, "attempt_count": 9, "chapters": {"chapter_name": "Cell: The Unit of Life"}}]
RESULTS = [{"id": uid(600), "test_id": uid(500), "student_id": USER_ID, "score": 2, "total": 3, "accuracy": 67, "time_taken": 310,
            "created_at": "2026-12-01T10:00:00Z", "tests": {"title": "The Living World – Chapter Test", "chapters": {"chapter_name": "The Living World"}}}]
PROGRESS = [{"id": uid(700), "student_id": USER_ID, "chapter_id": C[1], "progress_percentage": 60, "video_completed": True,
             "notes_completed": False, "test_completed": False, "chapters": {"chapter_name": "The Living World"}}]
ACHIEVEMENTS = [{"id": uid(800 + i), "code": c, "title": t, "description": d, "icon": ic, "xp_reward": x}
                for i, (c, t, d, ic, x) in enumerate([("first_challenge", "First Challenge", "Complete your first game", "🎯", 50),
                 ("streak_7", "7-Day Streak", "Study 7 days in a row", "🔥", 100), ("top_10", "Top 10", "Reach the top 10", "🏆", 200),
                 ("speed_demon", "Speed Demon", "Finish a Speed Quiz", "⚡", 120)])]
USER_ACH = [{"achievement_id": ACHIEVEMENTS[0]["id"], "unlocked_at": "2026-12-02T10:00:00Z"}]
LEADERBOARD = [{"id": USER_ID if i == 3 else uid(900 + i), "rank": i + 1, "full_name": n, "xp": x, "streak": s, "level_title": "Biology Explorer"}
               for i, (n, x, s) in enumerate([("Priya Sharma", 4820, 45), ("Rahul Kumar", 4200, 32), ("Ananya Reddy", 3950, 28), ("Test Student", 2750, 12), ("Kavitha Nair", 2400, 9)])]
POSTS = [{"id": uid(1000 + i), "author_id": uid(900 + i), "category": c, "title": t, "body": b, "created_at": "2026-12-07T09:00:00Z",
          "users": {"full_name": n, "avatar_url": None}} for i, (c, t, b, n) in enumerate(
          [("NEET Biology", "Confused about semi-conservative replication", "Can someone explain which strand is which?", "Meera Patil"),
           ("KCET Biology", "Memory trick for phases of mitosis?", "I always mix up the phases.", "Arjun Reddy")])]
GAME_ROWS = lambda n=3: [{"session_id": uid(1100), "question_id": r["id"], "question": r["question"], "option_a": r["option_a"], "option_b": r["option_b"],
                          "option_c": r["option_c"], "option_d": r["option_d"], "exam_type": r["exam_type"], "difficulty": r["difficulty"]} for r in question_rows()[:n]]

def _ok(route, body, status=200): route.fulfill(status=status, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps(body))

def handler(route):
    req = route.request
    if req.method == "OPTIONS": return route.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"})
    u = urlparse(req.url); path = u.path; q = {k: unquote(v[0]) for k, v in parse_qs(u.query).items()}
    if path.startswith("/auth/"): return _ok(route, {})
    if path.startswith("/storage/"): return route.fulfill(status=404, body="")
    if path.startswith("/rest/v1/rpc/"):
        name = path.rsplit("/", 1)[1]; body = {}
        try: body = json.loads(req.post_data or "{}")
        except Exception: pass
        if name == "reveal_answer": return _ok(route, [ANSWERS.get(body.get("p_question_id"), {"correct_answer": "A", "explanation": "Fixture."})])
        if name == "get_test_questions": return _ok(route, [{k: r[k] for k in ("id", "question", "option_a", "option_b", "option_c", "option_d")} for r in question_rows()[:3]])
        if name == "submit_test": return _ok(route, [{"score": 2, "total": 3, "accuracy": 67}])
        if name == "start_game_session": return _ok(route, GAME_ROWS(min(int(body.get("p_num_questions") or 3), 3)))
        if name == "submit_game_session": return _ok(route, [{"correct_answers": 2, "total_questions": 3, "xp_earned": 30}])
        if name == "award_xp": return _ok(route, [{"new_xp": 2780, "new_streak": 12, "xp_granted": 30}])
        if name == "unlock_achievement": return _ok(route, [{"unlocked": False, "xp_granted": 0}])
        return _ok(route, [])
    t = path.rsplit("/", 1)[-1]
    if req.method in ("PATCH", "DELETE", "POST"): return _ok(route, [] if req.method == "DELETE" else [{}], 200)
    if t == "users": return _ok(route, [PROFILE])
    if t == "units": lv = q.get("level", "").replace("eq.", ""); return _ok(route, units_with_chapters(lv or None))
    if t == "chapters": return _ok(route, [{**c, "units": next({"name": u["name"], "level": u["level"], "icon": u["icon"]} for u in UNITS if u["id"] == c["unit_id"])} for c in CHAPTERS])
    if t == "student_questions": cid = q.get("chapter_id", "").replace("eq.", ""); return _ok(route, question_rows(cid or None))
    if t == "questions": return _ok(route, question_rows())
    return _ok(route, {"videos": VIDEOS, "notes": NOTES, "tests": TESTS, "results": RESULTS, "progress": PROGRESS, "achievements": ACHIEVEMENTS,
                       "user_achievements": USER_ACH, "leaderboard": LEADERBOARD, "community_posts": POSTS}.get(t, []))
