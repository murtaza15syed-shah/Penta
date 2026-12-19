/*
# Populate default country landmark photos on seeded destinations

Only fills `image_url` where it is currently empty, preserving any custom
photos uploaded by administrators via the Admin Dashboard.
*/

UPDATE destinations SET image_url = 'https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'united-kingdom' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'united-states' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/374870/pexels-photo-374870.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'canada' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/995764/pexels-photo-995764.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'australia' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/208701/pexels-photo-208701.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'europe' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/109629/pexels-photo-109629.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'germany' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/534164/pexels-photo-534164.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'new-zealand' AND image_url = '';
UPDATE destinations SET image_url = 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1200' WHERE slug = 'other-destinations' AND image_url = '';
