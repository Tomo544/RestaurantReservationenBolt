/*
# Seed 10 Swiss restaurants with placeholder images

1. Purpose
- Populates the `restaurants` catalogue with 10 example Swiss restaurants,
  each with an explicit id (stable across rebuilds) and a demo admin e-mail
  (owner_email) used by the per-restaurant admin accounts.

2. Data
- 10 rows in `restaurants` (Zurich, Bern, Basel, Lucerne, Geneva, etc.),
  images are public Pexels photo URLs.

3. Security
- None changed; rows respect existing policies.

4. Notes
- Idempotent: INSERT ... ON CONFLICT (id) DO NOTHING, keyed by explicit ids.
*/

INSERT INTO public.restaurants (id, slug, name, description, short_description, cuisine, city, address, image_url, price_level, owner_email) VALUES
('11111111-1111-1111-1111-111111111101','haus-bodensee','Haus Bodensee','Ein traditionsreicher Gasthof im Herzen von Kreuzlingen mit Blick auf den Bodensee. Die Küche verarbeitet Fisch aus dem See und Produkte von Schweizer Höfen zu ehrlichen Klassikern. Der grosse Gartenterrasse lädt im Sommer zum Verweilen ein.','Traditionsreicher Gasthof mit Seesicht und Bodenseefisch','Schweizer Klassik','Kreuzlingen','Seestrasse 12, 8280 Kreuzlingen','https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=1200',2,'admin@haus-bodensee.ch'),
('11111111-1111-1111-1111-111111111102','alpenstueck-zermatt','Alpenstück Zermatt','Modernes Berghaus mit Offen-Küche, wo Alpkäse, Trockenfleisch und Walliser Weine im Mittelpunkt stehen. Die Zimmer sind holzgetäfelt, die Fondue-Variationen berühmt weit über die Talgrenze hinaus.','Walliser Spezialitäten mit Alpkäse und Offen-Küche','Walliser Küche','Zermatt','Bahnhofstrasse 45, 3920 Zermatt','https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=1200',3,'admin@alpenstueck.ch'),
('11111111-1111-1111-1111-111111111103','lac-bleu-genf','Lac Bleu Genf','Französische Haute Cuisine am Ufer des Genfersees. Küchenchef Marc Delacroix kombiniert französische Finesse mit Schweizer Zutaten vom Wochenmarkt. Degustationsmenüs mit passenden Weinen aus dem Lavaux.','Französische Haute Cuisine mit Seeterrasse','Französische Küche','Genf','Quai du Mont-Blanc 8, 1201 Genève','https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=1200',3,'admin@lac-bleu.ch'),
('11111111-1111-1111-1111-111111111104','ristorante-ticino','Ristorante Ticino','Familiengeführte Trattoria mit Selbstbedienungsbuffet, Nudelwerkstatt und Pizza aus dem Steinofen. Tessiner Rezepte von der Großmutter, Mitgliederräume für private Anlässe bis 40 Personen.','Tessiner Trattoria mit Steinofen-Pizza','Italienische Küche','Lugano','Via Nassa 22, 6900 Lugano','https://images.pexels.com/photos/1445416/pexels-photo-1445416.jpeg?auto=compress&cs=tinysrgb&w=1200',2,'admin@ristorante-ticino.ch'),
('11111111-1111-1111-1111-111111111105','kornhaus-keller-bern','Kornhaus Keller Bern','Gewölbe-Keller von 1583 unter dem denkmalgeschützten Kornhaus. Berner Platte, Rösti-Variationen und ein Weinkeller mit über 300 Positionen. Live-Jazz jeden Freitagabend.','Historischer Gewölbekeller mit Berner Platte','Berner Spezialitäten','Bern','Kornhausplatz 18, 3011 Bern','https://images.pexels.com/photos/2290753/pexels-photo-2290753.jpeg?auto=compress&cs=tinysrgb&w=1200',2,'admin@kornhaus-keller.ch'),
('11111111-1111-1111-1111-111111111106','mediterraneo-basel','Mediterraneo Basel','Helles Lokal am Münsterplatz mit mediterraner Küche: Meeresfrüchte, Grillgerichte und Olivenöle aus dem Baselbiet und Süditalien. Im Sommer Tische unter den Platanen.','Mediterrane Küche am Münsterplatz','Mediterrane Küche','Basel','Münsterplatz 15, 4051 Basel','https://images.pexels.com/photos/3201922/pexels-photo-3201922.jpeg?auto=compress&cs=tinysrgb&w=1200',2,'admin@mediterraneo.ch'),
('11111111-1111-1111-1111-111111111107','zen-lotus-zurich','Zen Lotus Zürich','Asiatische Kochkunst mit Fokus auf Sushi und Ramen. Japanische Produkte werden täglich frisch importiert, ergänzt durch Schweizer Gemüse von der ZürcherTerminal Markt. Sushi-Bar mit 12 Plätzen.','Sushi-Bar und Ramen-Küche im Kreis 1','Asiatische Küche','Zürich','Niederdorfstrasse 10, 8001 Zürich','https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1200',3,'admin@zen-lotus.ch'),
('11111111-1111-1111-1111-111111111108','sternen-luzern','Sternen Luzern','Klassisches Stadthaus-Hotel-Restaurant nahe der Kapellbrücke. Die Küche bleibt bei bewährtem: Wiener Schnitzel vom Kalb, Chateaubriand, hausgemachte Meringue mit Glace. Großer Wintergarten für Familien.','Klassisches Hotel-Restaurant bei der Kapellbrücke','Schweizer Klassik','Luzern','Pilatusstrasse 1a, 6003 Luzern','https://images.pexels.com/photos/67468/pexels-photo-67468.jpeg?auto=compress&cs=tinysrgb&w=1200',2,'admin@sternen-luzern.ch'),
('11111111-1111-1111-1111-111111111109','vegan-loft-winterthur','Vegan Loft Winterthur','Veganes Fine Dining im alten Werkhof: saisonal, regional, vollständig pflanzlich. Die Karte wechselt monatlich, die Weinauswahl enthält nur biodynamische Tropfen. Bar-Menu am späten Abend.','Veganes Fine Dining im alten Werkhof','Vegan / Vegetarisch','Winterthur','Werkstrasse 8, 8400 Winterthur','https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=1200',2,'admin@vegan-loft.ch'),
('11111111-1111-1111-1111-111111111110','amber-bar-ootwil','Amber Bar & Kitchen Root','Modernes Gastro-Pub mit Steak-Cuts vom Metzger nebenan, Burgerkreationen und über 40 Schweizer Bieren. Pub-Quiz am Dienstag, Live-Sport, Kinderecke mit Games.','Gastro-Pub mit Steaks und 40 Schweizer Bieren','Grill & Pub','Root','Dorfstrasse 3, 6037 Root','https://images.pexels.com/photos/260922/pexels-photo-260922.jpeg?auto=compress&cs=tinysrgb&w=1200',1,'admin@amber-bar.ch')
ON CONFLICT (id) DO NOTHING;