```mermaid
%%{init: { 'theme': 'dark', 'gantt': { 'curve': 'linear' } } }%%
gantt
    title Projektplan Note'teryx - Team 06 (Niall, Aleksa, Luis)
    dateFormat YYYY-MM-DD
    axisFormat %d.%m.
    %% Hinweis: Bei Einkommentieren von "excludes weekends" verschiebt sich das Enddatum nach hinten
    %% excludes weekends

    section Projektstart & Setup
    0 - Git Repo erstellen & Leute hinzufügen       :done, t0, 2026-12-01, 1d
    Meilenstein 1 - Setup bereit                    :milestone, m1, after t0, 0d

    section Infrastruktur & Deployment
    4 - Vercel Projekt erstellen & konfigurieren    :t4, after t0, 5d
    7 - Vercel mit GitHub verbinden (Auto-Deploy)   :t7, after t4, 5d
    5 - Supabase Projekt erstellen & konfigurieren  :t5, after t0, 6d

    section Frontend (HTML / CSS / JS)
    1 - HTML-Grundstruktur programmieren            :t1, after t0, 7d
    9 - CSS-Komponenten für Website implementieren  :t9, after t1, 10d
    3 - Aktionen & Reaktionen mit JS implementieren :t3, after t1, 23d
    2 - Website mit CSS designen & verfeinern       :t2, after t9, 13d
    Meilenstein 2 - Frontend abgeschlossen          :milestone, m2, after t2, 0d

    section Backend (Java & Supabase)
    6 - Supabase mit Backend (Java) verbinden       :t6, after t5, 11d
    8 - Notiz-Logik mit Java im Backend umsetzen    :t8, after t6, 18d
    Meilenstein 3 - Website & Daten funktionsfähig  :milestone, m3, after t8, 0d

    section Qualitätssicherung & Kontrolle
    10 - Alle Kriterien erfüllt? Kontrollieren      :t10, after m3, 6d
    11 - Alle IPERKA-Bestandteile kontrollieren     :t11, after t10, 5d
    12 - Rechtschreibung, Grammatik & Fehler fixen  :t12, after t11, 5d

    section Dokumentation (IPERKA)
    IPERKA Docx (ZIP-Teil) - Planen & Konzepte      :d1, after t0, 10d
    IPERKA Docx (ZIP-Teil) - Realisierung           :d2, after d1, 41d
    IPERKA Docx (ZIP-Teil) - Abschluss & ZIP        :d3, after t12, 4d
    Meilenstein 4 - Projektabschluss (DoD erfüllt)  :milestone, m4, after d3, 0d
```