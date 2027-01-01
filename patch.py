# चलाएँ: python patch.py src/App.jsx   (पुरानी file App.jsx.bak में रहेगी)
import sys, shutil
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
shutil.copy(p, p + ".bak")

def cut(start, end, new):
    global s
    i = s.index(start); j = s.index(end, i)
    s = s[:i] + new + s[j:]

s = s.replace('import Reels from "./Reels";', 'import Reels from "./Reels";\nimport Chat from "./Chat";', 1)
# पुराना 2.5 second वाला polling हटाएँ
cut('  useEffect(() => {\n    if (page !== "chat"', '  useEffect(() => {\n    if (endRef.current)', '')
# chat lock हटाएँ
cut('    // Locked', '    setChatWith(p);', '')
# नई chat screen
cut('{/* CHAT SCREEN */}', '{/* SHARE BOTTOM SHEET */}', '''{/* CHAT SCREEN */}
        {page === "chat" && chatWith && (
          <Chat key={chatWith.id} user={user} peer={chatWith} settings={userSettings}
            online={onlineIds.includes(chatWith.id)} onBack={() => { loadUnreadCount(); go("matches"); }}
            onProfile={openUserProfile} onImage={setFullImage} onReport={reportUser} onBlock={blockUser} />
        )}

        ''')
open(p, "w", encoding="utf-8").write(s)
print("Done")
