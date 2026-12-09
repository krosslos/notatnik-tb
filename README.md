# Notatnik Tb

Stwórz kompletną, nowoczesną i responsywną stronę internetową o nazwie „Notatnik”, służącą do publikowania i udostępniania szkolnych notatek w formacie PDF.



1. Design i kolorystyka



Zastosuj wyłącznie poniższą paletę kolorów jako podstawę identyfikacji wizualnej:



- #CC8C05 – ciemne złoto

- #ECA611 – złocisty pomarańcz

- #FDC823 – intensywny żółty

- #FFF36A – jasny żółty

- #FFFEAF – pastelowy żółty

- #FFFBD6 – kremowe tło



Strona powinna mieć estetyczny, minimalistyczny i profesjonalny wygląd premium.



Zastosuj:



- Delikatne żółto-złote gradienty.

- Zaokrąglone rogi elementów.

- Subtelne cienie.

- Nowoczesną czcionkę, np. Poppins lub Inter.

- Ciemny, kontrastowy tekst.

- Ikony Lucide.

- Płynne animacje i efekty najechania kursorem.

- Pełną responsywność na telefonach, tabletach i komputerach.



2. Strona główna



Na górze umieść logo z ikoną otwartej książki oraz nazwą „Notatnik”.



Stwórz sekcję powitalną z nagłówkiem „Wszystkie notatki w jednym miejscu” i podtytułem „Ucz się wygodniej. Przeglądaj, pobieraj i odkrywaj materiały edukacyjne”.



Dodaj:



- Wyszukiwarkę notatek działającą na żywo.

- Filtrowanie według przedmiotów.

- Sortowanie od najnowszych i najstarszych.

- Licznik dostępnych notatek.

- Estetyczną siatkę kart z notatkami.



Każda karta notatki powinna zawierać:



- Ikonę dokumentu PDF.

- Tytuł notatki.

- Przedmiot.

- Krótki opis.

- Datę dodania.

- Rozmiar pliku.

- Przycisk „Otwórz PDF”.

- Przycisk „Pobierz”.



Wszystkie notatki mają być dostępne publicznie, bez konieczności logowania.



3. Kategorie



Dodaj możliwość filtrowania według przedmiotów:



- Matematyka

- Język polski

- Język angielski

- Historia

- Geografia

- Biologia

- Chemia

- Fizyka

- Informatyka

- Inne



Administrator powinien mieć również możliwość tworzenia własnych kategorii.



4. Panel administratora



Dodaj w stopce dyskretny przycisk „Panel administratora” z ikoną kłódki.



Po kliknięciu wyświetl estetyczne okno logowania.



Panel powinien być dostępny wyłącznie dla jednego administratora. Preferowane początkowe hasło to „liseklisek”, ustawiane prywatnie podczas konfiguracji konta, a nie zapisywane w kodzie aplikacji. Umożliw późniejszą zmianę hasła.



Użyj prawdziwego uwierzytelniania Supabase Auth. Nie twórz publicznej rejestracji użytkowników. Uprawnienia administratora weryfikuj również po stronie backendu.



Panel administratora powinien zawierać:



- Statystyki liczby notatek i kategorii.

- Formularz dodawania notatki.

- Pole tytułu.

- Wybór przedmiotu.

- Pole opisu.

- Przesyłanie plików PDF metodą drag and drop.

- Pasek postępu przesyłania.

- Maksymalny rozmiar pliku 20 MB.

- Przycisk „Opublikuj notatkę”.

- Listę wszystkich opublikowanych notatek.

- Edytowanie notatek.

- Podmienianie plików PDF.

- Usuwanie notatek z potwierdzeniem.

- Zarządzanie kategoriami.

- Przycisk wylogowania.



5. Backend – Lovable Cloud i Supabase



Wykorzystaj wbudowany backend Lovable Cloud oparty na Supabase. Nie wymagaj ode mnie ręcznego tworzenia zewnętrznego projektu Supabase ani ręcznego konfigurowania kluczy API.



Automatycznie skonfiguruj:



- Bazę danych PostgreSQL.

- Supabase Auth.

- Supabase Storage.

- Row Level Security (RLS).

- Wszystkie wymagane migracje i polityki dostępu.



Utwórz tabelę „notes” zawierającą:



- id

- title

- description

- category_id

- file_path

- file_size

- created_at

- updated_at



Utwórz również tabelę „categories” oraz bezpieczny mechanizm przypisywania roli administratora.



Utwórz bucket Storage o nazwie „notes-pdf” przeznaczony do przechowywania publicznych notatek PDF.



Każdy odwiedzający może odczytywać notatki i pobierać PDF-y, ale wyłącznie administrator może dodawać, edytować i usuwać pliki oraz rekordy bazy danych.



Sprawdzaj typ i rozmiar przesyłanych plików. Zabezpiecz wszystkie operacje zapisu odpowiednimi politykami RLS.



Po dodaniu notatki plik ma zostać zapisany w chmurze i natychmiast pojawić się na stronie publicznej. Notatki muszą być widoczne dla wszystkich odwiedzających, również na innych urządzeniach.



Nie używaj localStorage jako bazy notatek. Nie twórz symulowanego backendu ani atrap funkcjonalności.



6. Podgląd PDF



Stwórz wbudowaną przeglądarkę dokumentów PDF z możliwością:



- Przewijania stron.

- Powiększania i pomniejszania.

- Wyświetlania na pełnym ekranie.

- Pobrania dokumentu.

- Powrotu do biblioteki notatek.



7. Dodatkowe wymagania



- Cały interfejs w języku polskim.

- Powiadomienia o pomyślnym dodaniu, edycji i usunięciu notatki.

- Animacje ładowania.

- Obsługa błędów połączenia.

- Estetyczny widok pustej biblioteki z komunikatem „Nie dodano jeszcze żadnych notatek”.

- Favicon przedstawiający żółtą książkę.

- Stopka z nazwą strony i aktualnym rokiem.

- Możliwość synchronizacji kodu z GitHubem i publikacji frontendu na GitHub Pages, z odpowiednią konfiguracją ścieżek i routingu.



Nie dodawaj fikcyjnych notatek ani przykładowych plików PDF.



Stwórz w pełni funkcjonalną aplikację, a nie tylko projekt wizualny. Skonfiguruj backend, sprawdź zabezpieczenia i przetestuj wszystkie funkcje. Na końcu podaj krótką instrukcję utworzenia pierwszego konta administratora, jeżeli wymaga to mojej interwencji.

8. Dedykowana podstrona notatki i responsywny podgląd PDF



Po kliknięciu dowolnej karty notatki na stronie głównej użytkownik powinien zostać przeniesiony na dedykowaną podstronę konkretnej notatki, np. /notes/:id.



Widok na komputerze:



Zastosuj układ dwukolumnowy:



- Lewa kolumna (60% szerokości): duży, interaktywny podgląd dokumentu PDF.

- Prawa kolumna (40% szerokości): informacje o notatce.



W prawej kolumnie umieść:



- Kategorię lub przedmiot.

- Duży tytuł notatki.

- Pełny opis notatki.

- Datę publikacji.

- Rozmiar pliku.

- Liczbę stron dokumentu.

- Duży żółty przycisk „Pobierz PDF” z ikoną pobierania.



Prawa kolumna powinna pozostawać widoczna podczas przewijania dokumentu, jeżeli pozwala na to wysokość ekranu.



Widok na telefonie:



Zastosuj układ jednokolumnowy. Elementy powinny być wyświetlane w następującej kolejności:



1. Podgląd dokumentu PDF.

2. Kategoria.

3. Tytuł notatki.

4. Opis.

5. Data publikacji i informacje o pliku.

6. Duży przycisk „Pobierz PDF” na całą szerokość.



Przeglądarka PDF:



Wykorzystaj PDF.js lub React-PDF, aby podgląd działał również na telefonach, w tym na iOS i Androidzie.



Dodaj następujące funkcje:



- Przewijanie wszystkich stron dokumentu.

- Powiększanie i pomniejszanie.

- Dopasowanie dokumentu do szerokości ekranu.

- Licznik stron.

- Przechodzenie między stronami.

- Tryb pełnoekranowy.

- Wskaźnik ładowania dokumentu.

- Obsługę błędów wczytywania PDF.



Nie otwieraj dokumentu automatycznie w nowej karcie. Domyślnie wyświetlaj go bezpośrednio wewnątrz strony.



Dodaj przycisk „Wróć do notatek” z ikoną strzałki oraz możliwość udostępnienia bezpośredniego linku do konkretnej notatki.



Wszystkie dane i dokumenty pobieraj z wbudowanego backendu Lovable Cloud/Supabase.



Zachowaj wcześniej ustaloną żółto-złotą paletę kolorów: #CC8C05, #ECA611, #FDC823, #FFF36A, #FFFEAF, #FFFBD6.



Zachowaj wszystkie pozostałe funkcje strony i panelu administratora. Nie zastępuj istniejącego backendu ani nie usuwaj zabezpieczeń.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://notatnik-tb.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/30823261-f864-43ba-aa77-a6e4f5b4c99e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
