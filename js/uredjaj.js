// Kompjuter sa mišem i tastaturom, ili ekran na dodir: od toga zavisi kako glase uputstva
export const komp = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const dodirni = komp ? 'klikni' : 'dodirni', Dodirni = komp ? 'Klikni' : 'Dodirni';
