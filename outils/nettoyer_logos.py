"""
Retire le logo GIMA des images mises de côté (dossier « a_verifier ») et les installe dans le projet.

  py -3.11 -m pip install pillow numpy opencv-python
  py -3.11 nettoyer_logos.py --dossier "C:\\...\\a_verifier" --projet "C:\\...\\solution-orthopedique"

Le dossier contient des fichiers <code>_1.jpg. Pour chacun, le script :
  1. cherche le rectangle rouge « GIMA » (reconnaissance de forme à plusieurs tailles) ;
  2. le remplace par la couleur du fond autour (ou le reconstruit par « inpainting » si le fond n'est pas uni) ;
  3. enregistre dans apps/web/public/produits/<code>/<code>_1.jpg et met à jour apps/api/prisma/gima/images.json ;
  4. garde l'original intact dans le dossier et écrit « avant_apres/<code>.jpg » (gauche = avant, droite = après) pour contrôle visuel ;
  5. écrit rapport_logos.csv :
     NETTOYEE                       logo retiré, image installée ;
     INSTALLEE_SANS_LOGO            aucun logo GIMA (la bannière rouge était le texte du produit), installée telle quelle ;
     INSTALLEE_A_CONTROLER          installée telle quelle mais une bannière rouge/blanche est présente : regardez a_controler_1.jpg, a_controler_2.jpg...
                                    puis, pour retirer une image qui montre encore GIMA :  --exclure 25592,25593  (relancer le script) ;
     A_RETRAVAILLER_RESTE_GIMA      du texte / un logo GIMA reste visible (emballage imprimé « GIMA » à plusieurs endroits) : image NON installée,
                                    le produit garde le logo de la boutique ; à retoucher à la main ou à remplacer.
Mieux vaut ne pas afficher une photo avec « GIMA » que de l'abîmer : le script n'installe que les images propres.
"""
import argparse, base64, csv, json, sys
from pathlib import Path

try:
    import cv2, numpy as np
except ImportError:
    sys.exit("Installez d'abord : py -3.11 -m pip install pillow numpy opencv-python")

TPL_B64 = "iVBORw0KGgoAAAANSUhEUgAAAIQAAAAsCAIAAAAraYdzAAAgAElEQVR4AXzBB9hmVXk27Ou611p7P+Wt0xsMQxekE9EA+gmKiBoVFVFUpESqJkFA6aEqAipiIYoFBQSihgRFEY1+saCgMFV6nQFmhpl561P2Xmvd9/8yaA7//z8Oz5Or1qxWwBkMkjyLaCpa07yxmdB3RlqZtfaugoqBdHiJKGEQGsVA5EKTV2SKGEws0SKzM5ipGrYShcdLVACYEKCpEUbABDOoophhxAwaZhgBKMzAGU5VRcTMAJiZo0TJYqCJETS8zAga/hedYCsFnAFC/AUNRhhJM/yFqmIreRk4A/8vCghJACSN+NtI4q+QxFbcSkAAXLVmNYCgLgt6RKlUahYFNCgqJ7DcyHRaKKhiNAdGGpSIDqCjwRANNcyZOCgDRVUJx6zRKTPBBIukMwiggDgVpTqS2QxZqRTQYGZgQVMhYaIwFWdmAJwptjLCLAscADMT0Ij/DxpUQMMMIxzFiBkCJpgjaTBCIWIAFQBJMyNpWwEwMxGBeE8hlIYZCiOJrUgCIGnE30YSf4UkAJIARISGGVy1ZjVJicjOV4Uw5iYkIGdR5hRFEhjM9V0Q0Mwkk1CBejUBzYwKMGdJgqBGFQajkQm0DJBJzVxfWNEA0AAlZhhEKfgLMSUAE1EjjU6UoNLMknOpCC4pcvI5BjPvRNXM+WRwxgRVwBlsBiEwZ0iggEYFZAYAIwAlnZFmBsCRUANgBEkzI2lmqoqt5C9o+P8jCYCkEX8bSfwVEcFfoYEzVq1ZrUCBQuH6ziTW8zLd2JYQshWFhQIsLZTjAbWDWTZCzRKNNOeciHcqCVZ5LWot68RMSwSITGeiRiRLRZ2dwsypA6AASQUzkUSM6jUTCiggAjUzQElHGmYk76OPwSAKJpNMtRRj6Vtikh0TCCoNZgaoI0UhJoYMNYUl7yGcAWjIoBOFAYqtFCL4M5JmpqqAAhARR5kBcWYGgCTUaDCCJACSRvxt3MrMsJWI4K/QwBmr1qwWENnHBBYYLlxevubh797aqCdQhFC2c3uobLWHVYoQCufhJJQiLmhZxCC5UWijTM0iNgS+7VoBjSYWLUjBVcyiCNEks2JKDmJ06mkCpQMtExA1mtZOa0GtNIACMwc6gRoAIyQ3i9iMkhNzdppcSqaAlL7MMTeTA2DEDAMohpcYoQBoMIh6l2FUzcxBlXBiAFPylgSivkze8BdUM1MzknDiBQICoMGIv0YSAEkj/jaS+CvOOTPDVpxhmMFVa1bTVK1I5si4uBm6d/50zRVXL8ndltSeflpcNDVmMxP4PuBFvCvpglHgnXOhrKzdTY6lIlfNgeLdh8l2i1LL0TvvSm+szLT0bLjU8LFsqPciLhfOgjAE9QPJt+FagKpFMRXN0MhcI/VNE6SZZbDQCCo0G6KIZIUqnC9izJ7iwATjDEDNouRMgdBIZyyzg5lRVaCWMsWyemTnmQkx72qHvyDNCIWZgPKSQEGdgvOg1prpYAQNJAGQNOJvI4m/4pwzM/wFDZyxas1qzjDpAsFzDhFv/a+JL31pG62Qp52GqjGQLLleV52nZAShYYZZBlWziCE2fapiw8omwkSsu0Ux2fT9MqgrShRNhMFaNTCEQB8sZMcgwizJIaCQNDxQD4/GWUMyOJqGRjjY9gOj2myj2dBmi41Gr5m0qEKNMqYyq1OhA5zIQFvJnmqPg1ATVacVTGjROWdQaDbkKF7QTkoPNeQkEBETUrOHiQqVlWUHM8IgNKEDSSXEoOJKF9hXOhEHmmWf1WoShkgygT6HQoM6A5LSTMTMFF6gzsrMSDhD5AwTkhDOgBrJxBi0VIKr1qwGYDH3BGi4Od7nr90+9dVvLGpoAfSnOluc+eHZDW0x51JrRKutTv1KNUm/ApCRQtH0Rahz3Rhs5KoOzVZlMStL57Vfx2z9RjACSg3qmTTlMsGnJEkDQTi1lERVmGhqQWAuFHANFq3QHEgjw9NFwzWL2lGaTQ2IznVaYbphPWd7vv51cZu9ovjsvQTvPN0M0DIk1Rl1obHVT+oKc94VMHXR1MxoVMsi0jWppFQmAZHNTJ1ABDMURoNnCaDWFEKhiVRzyCbOCZyZCs3MGQzRUCtI79SRWngVSZ6SDJnMCTR4QUHvovUdsyecwigJxlVrVivgYZFMpnMdO1/+dv/m20YarhKLYWDuW96Ktx4aR1qIvUZNAV2M2u2hN4luz8Z72DyuGyd7L45J3RvbvM6PT3HjxuHgW85NoW+FZWOramYBErNkhQktSxTAiUKs2ZPBviVBZIg+RzIhSxlSpYHCrLXBiSDSKRoSYkrJgMK7hhvv9Yfmz7I5wxGx3yisPeAHR+vBZmwV2mhm8XWr7YhhQd2U6EsRH0JwhuBLhlIaRdEuQtnQRkND2/kie5+81GpqNHEMhQVzptmxtgzvogHwiGpmTsWrkJaciphPycHUOCOLqoZsotkVnt5ZdP1IUkuXS+ecWNflXhNwqeiXMGSuWrOatCorXemYF6f6uas/P3Trj4da5UNlNXjtlXsc9WEAZhACBiMAJQAVCGaYZdLBYFRT7T344IOXfCb8/P7t2wWtrqSjlMDSpYTkZIb6yhCb1lNOac+8ztZyuKK5rERdpGycAapGbYYyV7V60GerpWepLAZEVZM6F3LqiadWOYOSJTEpMk1E1EQVmQYo1RVZWsmH2lN8EBEV1nVtzo8VVjULc94NtH2r0SpbvtFygwPSahUD7TA80pw9qxgdbqokmBXskZg1uzF7bhIxF8wVapxRW6yd0rKZBTOSmRApCJeVzMySMnvqJWUXbMBnK5is7is96YJTQrlqzWoTi0k9G3C6pO4+fcVnZt1xT7PdeHpWc+FX/23b1x+6+eZb60ceay9eMj4cyqBF0025ofbeB4zI8DPLf8eBGqOzh3JwUYIbaCxty1hn9SWfxa23LBkYriyrT1k7AjZQptpyVU/CuiWLbbedXjg6XtdpEpiM7E661ClSXTC3xBoObYqHIqdW7cR8DmXS3FOBOF8W1o8OCSWzpWZuVlBqJl30RAZNhdlQCE1ZJ42FeRPCGLVyvrBeHZwrDYCMBWbnpM6SadlqSBfW9bTRweFtF0vT+4woFoOfdhhZut2cbZemwueyEUOhRdnIroCXZsMawbdLFN6LUxHAq5kFpwgacm5aKi35ounb7OeWx2SyTUVZGxf0M2lctWa1wCpNgU3zmN+fXnvOpfN++ZuyWTy37exF37lx/m57P33Ym/Hz/05FOdkoZ0WZiLH84Gk7f/n8LeMv3Hvqubs9+Mh0y+V2YtWYrEv7wOted97Fvd/++sXjj29vqrrWKIISY4Fltze9cWT21I67De2793YH7De4eLHsuG32PvdYT9X19Fg1NVaNbZENG+03v9lwz89mKQe8aJ3aEno+byb7zXIiZ02aev0htWa3Dt7PG2pr7gIws2RCoy/KbBSDUtSAlIpgOUWqlYWMaWWFIYjrp8G+5ZyrwRbgHZxLCEYzZkUPJkPtedttU9eJplmTwUXTmqnWjKIRTROYnaBSVFJ76XtRZ7lsNIuy9GVpzpkrvA+59EVkMyGQZUkr1Lm6FcYWLZj9tjdvaTYGk4kpV61ZDWgFFCzpdN7UxLNnXLj4gdXKuGnvZdt/59bBhdtsPPTQdP/vypHB3NH1zdmNj560w0dPGxsph5HS8od+/75jd37sqcZQ6NKPT7n0wTfu/pXrw5OPrnv/hxt/Wjs5u1VqHlV9WrFuuL332R8bPfJIGxwpirbBFOYoUMCQHSqFCQpY2Lz5xft/f++11+7w+9VLTDrNstPvuP32nnPB2ePD7f7kZJyYtM0TeGELNmzs3nTL9rlXFa0ommOqwJilj6wQQVaQGcH5ppCaJcXhgRFLfefEDMmyaFVqVmTNAJjpE5iKUBdBRoZGFi5IlmoHUUpUmAUF1KA5VbkZirrfjzF67zUphKp5hpnlqkZUB0DY07KW2jPTXuL6uRDZrNX0Hq/8P1d/at3IaHQiCq5asxoOMWlAgZAXbtn4xD9dsNNDT02iGtt/91fc+h1rDqx+55t3vveJlGT5ktZeV14+693v7xu2VDoHVjbc47/5UXXyJ+Y++fRAc/baXrd83xuXfuVb6ZE1y088fs4zG+b2UVl8kTb1it1fcdGFjTfsCycZQVC45EUtBo7TWsZ2RgZqUxckKBJhG57sn3Xp2Pd+VM8ebG3q1m95zeLvfqsohmBQQKCgWExTP/v505dc0lj5KLdftuSod/hWkXuxn/oVXVd8nWJVdauCk2NbdPOWWRt7XP3o7EpK5yZcv9MiWi7084CigawQIzXlGGMV6/bAwLx588aDxMHABJeEZlAVtdzPhXc5Rk/2rJ8sFZGiBiGRa81aV0FYimkdUxwBIJhKgmTaihpy3Fj6zQfuv8unLtjMEaeFAVy9erV6pKTOBYHN3/jCk6eetf3zG7va3XLgfnt893ap8vMHvap+dLKzw3Zzrrtw/pvf9NjPfr1099c0hpqdhj370AO7vHLPP91zt57w8R0253GZrk56w7Krvxl//ftVp50+uH7zgn41Kdy465IdLvts+9DXTWqmRAe0k7hcgGqFRKjADC7XvSBNZ6ZEz2uBOj3y7O8/cMLSJ59uT8XOew9bfP0XivZwVhFmo2YLnkgx/+ZtRyy6+zfjhx6w350/lGYTAKEwMwgAMgMeBlDX/+b/Pvu+j243nVORNoiOnvj+gSMPn5wKVvcdo/fezIpmo0zmYiyypm49/uMfyPJ72WwzBlU1E2WBVE/1+jEn3wztGmVVmTpRg1glVluXGlswZ1ErpQ2Lglb3imhwPlWFciyj8+ZDt7343E1WeAUNXLl6FRwsmdAHZ6PPPPXkKZ/YZbwzplPjbzp431tv6z29trfXQS/svNvcay6bd+C+D15y2fhP7j/4hm+73ecll5/+8EfmvPaQ9vHv3fLF65+78stuw6bFHz967qe+0Lvrp8+fdEar2x1rdccHBna/6prht75tC9gwKys1j0gGiGfCioew/NG8YG7cbWduOy/ShVo9oV4iVFQe/eez5t14G6e79UnvXnTtVa4YNAOQjQoLJLqbxh54y1sW/nFN5/DX7nHLbRxqETPUzEhnZhUqb8HVkkobe2r1pnecst0jz2wcHKvn7LHDzTfLfjsAMGRRZwIzCDHDzEj2oZuu+lTr1u+yPZCEyG7aOO2gRbPYfulE1e90OnFiqujERjSXMyVDSXQHoza79ZxOJGxTWTSSEjpdpBq+WdVN40TM+V1Hzjnv7M259ooZXLl6lYqpgnQNp8OrVj97+rm7RmzEdPc9/7DnV7429scH/vTmt+9y9+1z9/n7pz7z5clzLhw/eI9X3/2j2pVt9Da+4R9WrXl8t89eNfeDb195yRVTX/jOQcedGK4+b/I//2Ps+E9u07MnBjY+tcdeh93xw9RudEQGsyIDyrrhy6wv/vLuZy+4ZvffPf2Ysbj8o7uec0qXQYCGAqIA1KT+1s1jp/6Lq60+89hFV1wmroGXKACDEJh47rlVbzhi7pPP1O88Yo9vfAutApYNIF02JZlQuxicSq/Mrp7aeOTJ8ot7pm2qf8QHXnnT9dLwUPaFHuYMigxLLkNdkSnod1/810+G//41whDJquhRtbspVie/e9fjTu3F5KtcxX6v04+dnlVdS3VM015j+cKmZ776rVnPTLad9SS3U82E6K1maNWVEGP9HI47tvHPH+ukjlfM4MrVq5QJWSDSdmz89t71Z120M4v11uuf+P49rvzs9Nq13Scfn7vnAc996aZnP/e5Rf0t4//wf3b77rcTWKx59Nkjj9TntsRlS3a9+6vVnMX3HHX6oX/3huZ5p47f9O1n/ulf9446Hjd2rrxm8Wknm8RphqGqgvOmIRfoPbv+8Xe8a+CplWGEdRTMX9xcthMbI8Mjs2TWLIwMprkjYfa87s9/lb7+HXaqeMnpS84518yTME0kQQdg7LFHVx32tnkbX8wfOGr3r3wFQrMMGuEjagcHS9QSQMW6If6p957An9xZIeKTF+7yyY9HWjB2DQ01OihrZ0Q2MEQnHJ988YJPyn2/lzBEb2Ddm+r5OYtnfeMqWfgKAwqDShY4MxAwZMKBQIyrzjzbff+OkYbrQduVUkNyyJRGvxscn+un9sdOjacdi050Bhq4YtVKpao5o5sV4H589/j5n1palM9JjTNO3e2TF2qsrCgf+9GdK4855XVlMdkfnzzqHft99RuGvOW3v+scfWzZ22RFa3zB9tvfdbv0e8+uWLHN24/sfva6py759FJRszx07//4XXdNWiWhS8n5MpsL1I33/OaZ971rW+31+p0gYRqSsvOqjJWZZTDDtSWkciAMtht1TJd/fJtTPwYVCEwTTEhCuOW++x5667vm9Wo99bhdrvw0XqKKDAgAQmnZtCBp1Nrc5Nnnvvi1G2bNmzt6823uVa9UqzyLPthQQDNdTROjJ2CQuHnzhrP/OTz6pPcegE954/jk6MdOmf2Px/XZMNWWOTrNlhhNxJtDpIuomwhr//MHnbPPml9rP7ugzhD6QqWW9XQh8mSqF559ph7zrrqXBS/hypUroVZoYWazW2Hse9+duvq6JUWxibE476ydPnbm5vseCKhth4WrTvjw4rt+2fJ+7Skn73f1FzIxcecdkyd8dDR2N9Vp84GH73PrDYVWW6YnW9stmzz/go1f+kbDW3fR0K53/zLMX5iptOwoClqGE/fE7f/+wjFH7bjHK91++zfGe7nTV0GFlJxWqPuarIp+Sxd1SmPTcxL1sxcsfv9xUEBgmmgCEsL1P/3ps+/50HAIPOu0nT/xSTMjDZZBmvmqM8X+RDFrAU2yYJLib/3+E8eeOOegVy/+2V21xVLEjNOsBlOJlFBoghfxRCak88y6yTPPdC8854JXqu/mR+u8403Xztpt/zpDVQpI8uYYmVk53zBWzM7ULOfJjU++78ONlY82ykJhWUtTetDHbvB8xPrLLrwwH3FEFbPgJVyxYoWAsFKJuW2//htf41e+Nq/wW6DNyz+9w/HHT5x7Sefu/5z7+991Xxxb+e4TR+69Z+CKC5aec04Nut//bt1b3jE1lpuv33+7f/tynNW4//xr9jzqvaMH77/hzI+O3XDHbA1u2bLRX3yPc2ZlhRLBkATM2Yl75DtfGz/25IXHfXjeN75WQkyh1bTv1YgRsYZm08iY069/8ehFV/oqz/rGdXPe8g7LoFNTpQlICJ++/dbNx55WDDZbl56/w0dOBmGWSYNR4TY//li1af2S1xyIJJWzPqk/+fkT7/7Q0GGH7vyDb6Wq60M7oY6pnnp03bydd8jeooTCRKgwdFc/MnX2+eiOsbBsdb250je9cdvzz5b2SCQtIxAVUTz7ZFwwb7pszInefI+Vh/Pm+88fdrQ9vMp8rryEKMx0BmjtnDztbPsrPz1x0MGoa2cwgqtWrBRoV4p+cAub/sXrrh254eZZwTZBh774pSVHHb3l/AufueYzA+89dvtvXdN/4KHfH3PivFfstc0VFzXnDG285+fTZ51V73b40huuaHDz8g8d03l43cE33RZef8i6k8/o3XzLsKW07z4LfnKHDjQULikaMUsQlQhw9XXX1R87Z94pJy740mcLhgQRGEEARAI8gAikX9zxp6M/0iiGF3/7SyOvPwwRCGrIyI4khI9e/9XuP33CjwwMf+7T2xx9DAQGBRQQQtb95le+113whjeZWSbMKGseXfGhf1z8lrfMu/RsxNro6DC19rn7f/jj1598AixH8QFOqGbs37988tzzUzUmRVlbrG1w8VWXNfbbT3MS78zMEXmi88RFVy05/iju+Ypm5SzUVEtaVMGm/uXM6Zu+3R4cmHbJqw9RnClytFCsK1vLPnf15v328FV0BiO4asVKI/qurHxeVHLzJZ8e/f5/DBduXeEWff2r8w975/gJZ0x959sbBhrbXnPW3ONPeO7O//nj8R/d9+wTF+y2562nnLrP+975yosuW/vkE0+cetbA/fcO7rrjLt/8uu229+PHnenv/Lao1nvvsuh7t7QWLJvKBmelpiwqhgYbv//Xc5sXf2rBaccOXHR5KIc40DAGoxZqhmQmYBBi8x1fffSU84ZHFyz62hdHDnodKqBU2AxHAaB/+tTn9OIr6tH2oq9dv+CtR0BhEgkajAib77qnOT3ROupIU4WJOaYtE/d//IJ9TvxQ6zX7I1XqIK6x9q57/vC7e99x8QWKWDM0FRAzSO/nv568+AIw9qg9ZXng4dtffkEkhBCDmEEsrV3/0BuO2e5z5w8ccSgjzNXQXKGIXuqf/rhz0sdasT9d0oyNWkRRMxpl/ej8HT9/9Yu77eL7PQCcsWLVykxoFGnIQo3PXnDp4p//IhRcN1guu/Gbowcd2jnylO4P75walQ3O73z9F2f/w1t/duOtu2pqhuafVqw54LzTp/OLm4+/yO761chQHt916c43fhvzl6388OkDv/iPQSke9bbgu9/Z4aBDLZtRpbbUyPR0LP5w3ifCFz83sN12m+YufXFg8JWnn7r40EMUDBnibRy5DxmBm7j5hk2nnFUuWTj7tq+N7HEgamWRYQb1IEE+eO4nm5//yvTc0Z2+c+PQ6w4GxJAJwgx0E9+6MT785OwrLhIRy4BYd/OWe790/d+fdnI5Z1RUs3ip8m/PPsfmzjv4/DNMUyVFAzOSmat/+LNNn7nYxNT75xpDu19+WbH3XhnWVpgYgQyZ/O0vp486Z8G3PyOHHJgj1VclXa2BgjC5YcO7jpUHVmG41DqCTolsGrOOL1y67PNXblq2VGLEVnxwzYqoeYStOlXbWHrkrAu3+ePy2umGeaOvvOmmYp99xg5548TKe/P8gfmPb3lqt11Gv3XVNnv9PdZ2tTfldtpx4n9+tvzSC3b6w8ZRujEb27j/7nvfcivZXv7+jyz+3S99s7myP7HL129c8I639QBTtAzZJQveDHr/rx8++bSh5Y8WVj412N71c5fPPuH9UFAdoLUnIN5k43Vfmjr7/LDrstEffGN4+z1hyZigjipKiPBX//TRud+8dcv80b1vv725776AEMlgBGF+8qprn/7Dg3vcfAOCZ7QkmOxNVX/8w+zX7O9Ci3QZjJu33Hb4e/Y/6l17nHWywipzpUEYja576x3d66+qEfqZ5ZsPX3zumV2EwuBhJAHUKT588UWLv3o3rv3k0NHv1szgItXYKxDUUD1y9PHuF7+e3y6F2vHspX6hrp/Q2X6XbT5/+ab5c6EKgDMeWPWgamqijD7Pm5x6+uMXL3n48egwvXTJDrff3F227dhue859aHVyzQkfNeXHtt/2wO/dMbLH3mbVhp/+aPX5Vyxb8XgoWj7gOZtqHPHmPb75b9g4sfroj+ywavVEQzY7zD7krQuuvWR87lyk2KQvlZVQnZVID//0h/GLN/XWj/eWbbPnWSe199tHSaf09IA6ioLP/uuletkXir/bc+QHXy/nL8uiBgOcAzLMgfcfc+w23797/Q4L9v7+bbLrLgoUSIDhJaH+xJXP/uznS2//Stph+5zpnPnEkHp1KcICqpFOn37mB4e/84Czz9jxhGMUQKZYhpiITH79lskbr3Z+YKLrt/viNWm//RytNAphUCon1z52/7tO3OaxLf0Tjtjjmk+RNDOmiNzIwUSw8UvXP/+Zaxf2q6bpZEs0xdKkV6Gzz96Lrr5k08iIaMZWXLVqFSTXWeOAm7dh/dqTLlj27Aup8BNz5+7833fKvDkT3/j64NPP5cnuhmrT7Ocm4obqhQMPWnL2iaPrx575xDnFU+t8MWtsFmy6n7pVPnj/3b9yeXjsmVXvOXbRurVVw1FtXT+NfvrSJad+pKvmxQYSAcdk6ug8dMvzUnsLBQealYQoCJJgXp01QPbzk+ee5T93Y/ONBw79+/U2vMQjOpNsEJXoNBD3veXdO9xz37o9dt7nju/GbRYQ8GpGZNID1XkX/t9bbtnrtu/MetWrJw0jRkc1WAKdisK6jv7279115r8ceP0NC958GNRoZpJNgoBj13053fLNKTSmdtp5uy9cVQ+PjJJeCUDFBOzd9V8rbryxmqhn7bP7zuefYe05jQxNffNBXSAwsfy+x04/a9kTGwuk8SbLFEOtnW6aOuTAeVecP9keRorYiiseXA6xRNMRv+0TT60/6cIFGzdNljrZHNz9us+Xb30TTED8LwP6VX+89I2623pxsuz0Us1pXw/2mTvTOdbh4L3lV394+KTTiskX2r7V6vSjYeXI3F0uvXDRMe8h2GNO2QfQw5wj1SBmRoCIsNoEZl5YwhhZpcdPPt19687mUYfP/vbn+uWsBnJQgzlAVMBq/FeHHbHT/Y8//5p99v3+rXF0WEBnAJkBb6j++fS7vn/ba3/0k+G99u7DBbMSqqwquIhSgDb02WPev+JnP3/tnT8cedUBpsmogAlLVR276kp+767n/dDgJR9d+sbD0TMUHBf4rK1IBMrEevT6sFKt7i+e66VVmBlyspRc2ciWrbvmQ6fP+dl9pc9bShusqnZy4/04/o43zLrgXyaLZpEFgJlx5ao1YmrU0LBw+3/q1TeM6HRnbrllS1Ut3nHkHz88vM8rN82ysiujY0V/0HOWHzChK2xkpDU0Ki5EB4KlGckICxbHz/nMM9+8vlFWw5UCBnNTVdFbuGj46CMXHHd0WLptH04NJeGSiSPMVDBlqGFNiCM8YAoncHX9+NEn2R0/K09654IvfDqFVjB4GCyDnkD14gsrDzli2cNrNxzx2t1v+aa1B2gCKgAlJNnm4z+w5rd/POCm7xav3ivCSRRnYEDWTHFK+BeeXHnI4Zs6/f3v+fHgLrsD0QCDOitT1dlyycWbf/ITO+C1u151oQ7MRYZ3NgkUChdRh9gUD3MAlPCAZZBmRjoFBAnwuubDZ4zc9dOmdCdLNGJqZL+pj+oDbx8567QtsDIJtuIfV61yioaTUjuPnpIxY8sAAA5BSURBVPyJvR9Y02jXa9v9OfWAdpvTjZKz0IplRT/tqwlJY2Jttpq5MTlYcmSuaw40i5aMFDp7yM8a3ek1B3VWr5bLrutOrc1DfjBaPzjJaXYcGeuldSXrV++204eOXnDAQW7ObLTbGXAATDKhpqDA1JDZz9KrZP2GtG7dMxd9Xv6wcvATJ8y99AIQgAICy5EuQCeeePrBN71z6dMbOse8ffcbrmPwpkkJ0gmcTU1tOv64h/771393wTWNfz5mAmhkFIbao5Fgzkiu/+aXt5x58eTCBbv95L+GFi81SwQhZvB5Ymz8vHO3PLBq9OIL5rzxjZWmQp3NcPQKZRp3cTg3QdelebJQOGaYGGiAwJRMxMRN39t0yr8sHsVmrRpCWmtj5Qc/9L6hj3xonFABSQD81ZqHTIsh5MFq/cQ/nr3k6We9WO0QS2cxmZhEDHZMqZOt6CwPJpniSC7LsrZOHidys5sQ62ebZdMNz1687fOdjXPqKSmZXWj2bKI0VR3o5UEpqDJZWd0awKKFrT12DH+3m587pxycG2q46QnrVtm7uoxb1r74/JOPy6Yt7WfXx82bMb5lmxrdtx+UPnhMMTq30Wy7dlEMNDwLmTNn/KHHV7z93UPPTbRO+eDun78CJkbNEFGAkKnJFz7w3id+8vudPnbG/KvO79GKrJkuiTUSxQOp+t0x75/7vV9uftUer/jRvzdnzY2AMyi1VLEtm1786Nmp5RZ9+cudki6zKc4qUBSm5jt0ahiFZaMACQARzEBVRNKz9ogw9+hj6z9winv2kVhkB2vkclMswhmnDLz/XZ0qQYykmXHNgyu86pD3uuHJpz9y9vy1Lwz6UouiF+BC7cyp97WYxeySmljhJRijocjIkmCFU5YBU078VCqSTDdMytx3WWuMaqsLgcs+WFVPBQ1tN9irdDpVVWFTzdxxIYSRYZTtXLd7lUzFVPfpAkLOUqFIoB/yZaNfP9LQjit61qyboSzL1Gp0ysarjnxXOTr0+KVX5vWbF3zw6B1PO2VaLHqnzUGVEEpfbHyy+tgZz/xq9dJjjpt1w+XmGjQBoTCCADr337vpvSeFp9ZtOORVu//nbeXAcDTNBKAN+P66tc+cesb8g/Zpn3XuJtiwsZkT4aOHo/XXPNj9xW/K5lwLWQSNMvjF29ne+8RmcGoSCdEoWX0orffU+052P72nHPY5x1Y/vMCGv/jMxlvf3OtWFCMJgCtWPJizuYZIZ0u+8Y6BFze5qS6nY93tNbZsRsUMB+8CkbxVDlVhFWomTbGnOaEnznmgzzo3SmubtHP2ORotuxzpXGyaUiV7UZg4BptBIy1JlTRneJh5JGJGI4s31zBqqLuFSxU9Kxlyuq6oRnpFWwanfAq9rkPqUKJvVqUM9jseuTs04gYXdBuSy9Arh5yWqQTzxgVPPFNu7r8wb1Y8/JB63sKiGAqzmuXwcKvZLLZf0vn61/H5GwbRGHvj3+9w+y2u0XZZ4UxBEcmrH3r0i9fudNpxbs+/N5hYAkxNxuiGyWevv379p78wOjhQWW+IBSZjvdceO117hW63tE8bTAS1AvpOHNJTZ54t/3bzYMuhYbM64emi1brivPCGQ3u9HqgkAXDFytVmnJboC86vog74nqQKqCxrb6oxVRdTsewmV0enqaiTU1gVGbNabTGyp/3pTtXrhqhY+9zGe/841KsGai2hwkqLYjK0KVlhZlljDI6AimZnZNYQPCkC81QjMryZRcIIAb3lWBS1Oo883sA20wWydEMqUkXVXIY6i8AKTLJALwl6YoVkIplv95xhPHmiOTKsfjJOTzk/nWpnoTaAmn3e1CoXMW6fC+vGTXNHqj33q1otbRUDyxbNag+7Zss2ra+eenj4sNczDzbhZf6sYr/drNlSNn3qv3DBJf3v/vvwQOii79QXUf400Nr1658d2vd1fbBlALOoy4Qy9e6+c/0JZ49arFzd6su65tCSyy/pH/zqXtWnw8u4cuXKnASFzzk3M3uSxQAnambOlCpOzckMDyYqoF7Vq6imQKiiYKB3lnJjemrz6ofd5rFifCpMdfz0tOvEumix6hcpI8Uco6rFnHJOHY0W+5Mp9/uV9GpXd1HXpcFbXSYRWFArtaaqN3EEjOZJc0XhoFqnFMqyirkQCPu1qPimmzZz2vFmUg4nn0K3zyAY6afuAEx9qNAPxlbF0rLSaiQUviPMOdM1ZfM0sx8bkNZu2zSKZuVQu9xMVWy06y7Yt2LxHO7zin5RYnDE9cab//WjwfUvig9dVoUyJHuBfuSY98x+z4cpgT6wjM4CQI4mPLdu7QlnV4886oOBYUsxusull288YK8690QEW/Gh5fdBTeB6pMJn741KwCnABCuSiYlKNoEDUJqSpgrvKJm1l1qzFaKI3ntDDgJIlgCTLCaoyCSMlWn0dRQ1NQsxkeaSSgquVu11U3fa+nXV7caqV01XsTOZOh2dmo7TU9btadVhP7Puolf7ug5mhWqTot3OALODV82cARWnJGFeMi3UrJ13w3WOjqyhsUhZZKhS0aTOgNSYLqui+WKZzHFx36denF7Ubu28cCBZVde5CIw59+sh84T2ct6SIb7sR3Xanc+uWDlhUrEuzJxZqnRjaNishaTz4nTAmhh2LvSaU3PKonXfI/0N663QTQFpePHOl172wr6756or+DP+cfUfMjDc09r7TvAOFNRgNjP1KOoGUwExwpRMMCFIipGEKJPBzDKsUbhsUFXQEjNpSrhsYgVRi4gCjmbCLJrFZUdDCn2UNQT0XkrnaSAZCEnZGbSuLKeYKqkqrWNOtfWzdqdyVfs6Wmf6ibv/Z8H6cSVMLOecNNaxwxi1rgi1nBpZmhmlE8sabEY2c6SpgNnM6ey6yM5NC6JYK7HyGNhxSZzXLnu1wmofrBs1GJpI0712bmpXSEYqQyripMYimY9IEJqpq6Onz/2IOuWcei02Jz2AvovI/bl+QLQywQYXNy1cstvVV6/fdpuQk+AlZsb7Vq5OIc7qoS/sej9YK1ibSw7MVvTFsJWYOBV19KoJzkESkzkv2ZyB8LRkgJFiBjEmFQeYRArNSKFBAM5IWYxiMON0acmZNyoJmDMkmIeRRIYIsiQT16DLFCdKOKZYFEXd7TSE3Rc2NjvdEJMzDVVGzElT7lUppVx1Uacps26c0ule3emh02Gv66iMFbOGrKhTIxqqfqjNx1yhAnXh/EXmfJ16EZr7tevmovTTqR+8NFzpo9YEshpS1/otDJY9wnLtYGZ16g5IIKoq1pSytn6ZVTQX6kLPplpljr22yaTmlbsu3vML104MzWmkZBRsxdV/eGiiGRdMy2Th+sENxqSMKiqg5kBkQVIIAAFMzACaAHCGGUlAQ1BRQsUymAU0OINTzDAhlUq8zPASIxXwIGAAbAaRYCQDJQFKAIa/MMJAwlQ1aQzOe9DMRCBBIJwBwCzDTMxooJkjWhaCkWbICanSGCUny1CtJaWYtUuJMRV1JFI25JybZUM1UaPr15jopuluY7ojU91Gt//cIw/Fyc1t0yLWEmsHo3pJjmJK1QwBaDBEmCSrCck2nSkNteGqfGLY+6jzOpp78fkT3jb7Hz/SL4ZFzYiXcdUDq6eaU/On8WLLK8LsPiufjIAVkjyRnSkNM4xQx0wAqoIZSo0OoiiyGEHTTMkCI2gIqjQQahAARlHAiBlZ8BKyjAzJMmHixJSAAQQMf0YSgBJbiZmpmTpmVZJOwJy4FQAazAzCGRDajGgQgg5qoKqQDkq8jJqdQAwzTAihkyAiqkoxkpoxIxgbQDvmdavXjD+z1k93ZHzSxqfYne5bP6XK19nXkVUf/b6rU5EsZKXFkGWgh4i6tmnfrxkrkWK6xvTCBft+6bINu+80UUtAYWbYiiseXB6dtpJOFaDJQNTkk0EAh9QwWhY1CAACDhTDDKUqkQVKFUNQ0ABIEsygwSucaRI1KgHDS5R4mRFKgMEpJDslYHQkzRSZJtiKgBhoEMMMQiE0M5IZ5kCzbGbqDIASBgFghPElAmitACgeAJ2Y0MzUDGCiwVJpkWbmqHAGMXEGqLgs8C6IGhPE0zTTUIg1g3eaXT+yH6XqAdkQLaZca4pV7kyzW2vVDSlLTpbR50jSvtqkqzvl1GS7h6nJ7lh7aIej3/HcwmFIaPTFiJdx+fLlNBgxwwiaAjAKDYAYFQBNABjAGYBBlBADoEp4hTPMMEjPQ0klyoRCLbmkAKhimEGDM8ygYYYZs3NJQBMxKLGVikEJQLCVGF5GIw1mxq1AE80OBqURmciCBIOYEkbQJGQEI8wMUEc1I5Ap2EqQzDKgBGBCJzQEehGpU/JFqTNSjrTShzrX6iieZllEjEagcA0HRxoBMQiYU+0Bl6OD84oYRhOq5GrVKMyl0nsfk+tbOS3eMZapbxRsxQdXLKeBJgCMCsCIGTTQYFQANAFgBIQ00PC/jJhBgxEzkohTUUIMXjU5BSAq+DPFXwhmKLZS4n+pGRgAKGEQJWYYlSTM8BfMFBpeooCIgQANLzNihmSacIbNAEClgaQZDaAYgEhTiBiUNCKEAMDMoEbSzETEcu0ojpYsOZA00FQIBRFUBWLQTDPnXCZIqqqZZRcKC5kwZKPVTi2rD2iq5B4b0oBkZRfwADhj+fLlRhWDEjRPg1FpMGIrBUATAEZACICm+DMxggYajDAqIKJQwQwajBBTpdDw12h4WVAFoKIAHPj/lAQHRwgDQQwER1ps8o+WB7cSFHQ3ipimImJFxYqKL9VIS10DkY9ZxTUwxcWrQSriK0vNTPmLKBLlx800QOTioMd9ha5cKbQiypXZxnZz3FpyM/Yq6vJTqyBwTfTWilj3nZi5zvuomfaaVws8o0c4aZ8XCSDpA3cghWjEOVmHAAAAAElFTkSuQmCC"


def masque_rouge(im):
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    return (((hsv[..., 0] < 9) | (hsv[..., 0] > 171)) & (hsv[..., 1] > 130) & (hsv[..., 2] > 110)).astype(np.uint8) * 255


def modele():
    buf = np.frombuffer(base64.b64decode(TPL_B64), np.uint8)
    t = cv2.imdecode(buf, cv2.IMREAD_COLOR)
    return masque_rouge(t)


def trouver_logos(im, tpl, seuil=0.55):
    """Rectangles (x, y, w, h) où le logo rouge GIMA apparaît, à toutes les échelles utiles."""
    H, W = im.shape[:2]
    m = masque_rouge(im)
    trouves = []
    for s in np.geomspace(0.22, 3.2, 36):
        t = cv2.resize(tpl, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR)
        th, tw = t.shape[:2]
        if tw < 18 or th < 6 or tw >= W or th >= H:
            continue
        r = cv2.matchTemplate(m, t, cv2.TM_CCOEFF_NORMED)
        ys, xs = np.where(r >= seuil)
        for y, x in zip(ys, xs):
            trouves.append((float(r[y, x]), int(x), int(y), tw, th))
    trouves.sort(reverse=True)
    gardes = []
    for sc, x, y, w, h in trouves:
        if all(not (x < gx + gw and gx < x + w and y < gy + gh and gy < y + h) for _, gx, gy, gw, gh in gardes):
            gardes.append((sc, x, y, w, h))
    return [(x, y, w, h) for _, x, y, w, h in gardes]


def petites_bannieres(im, max_aire=0.06):
    """Petites bannières rouges à texte blanc (logo GIMA sur un appareil, un emballage...). Les grands bandeaux (titre imprimé du produit) sont ignorés."""
    H, W = im.shape[:2]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = (((hsv[..., 0] < 8) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 140) & (hsv[..., 2] > 120)).astype(np.uint8)
    md = cv2.dilate(m, np.ones((5, 5), np.uint8))
    n, _, st, _ = cv2.connectedComponentsWithStats(md)
    out = []
    for i in range(1, n):
        x, y, w, h, _a = st[i]
        if w < 14 or h < 5 or not 1.8 < w / h < 8 or w * h > max_aire * W * H:
            continue
        red = m[y:y + h, x:x + w].mean()
        white = ((hsv[y:y + h, x:x + w, 1] < 40) & (hsv[y:y + h, x:x + w, 2] > 200)).mean()
        if red > 0.25 and white > 0.12:
            out.append((int(x), int(y), int(w), int(h)))
    return out


def fusion(rects):
    res = []
    for r in rects:
        if all(not (r[0] < g[0] + g[2] and g[0] < r[0] + r[2] and r[1] < g[1] + g[3] and g[1] < r[1] + r[3]) for g in res):
            res.append(r)
    return res


def effacer(im, rect):
    H, W = im.shape[:2]
    x, y, w, h = rect
    p = max(4, int(h * 0.12))
    x0, y0, x1, y1 = max(x - p, 0), max(y - p, 0), min(x + w + p, W), min(y + h + p, H)
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = 255
    q = max(6, int(h * 0.25))
    ax0, ay0, ax1, ay1 = max(x0 - q, 0), max(y0 - q, 0), min(x1 + q, W), min(y1 + q, H)
    anneau = np.ones((H, W), bool); anneau[:] = False; anneau[ay0:ay1, ax0:ax1] = True; anneau[y0:y1, x0:x1] = False
    px = im[anneau]
    if len(px) and px.std(axis=0).max() < 14:       # fond uni : on le prolonge
        im[y0:y1, x0:x1] = np.median(px, axis=0).astype(np.uint8)
        return im
    return cv2.inpaint(im, m, 7, cv2.INPAINT_TELEA)  # fond complexe : reconstruction


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dossier", required=True)
    ap.add_argument("--projet", required=True)
    ap.add_argument("--tel-quel", action="store_true", help="installe les images du dossier SANS détection (images déjà retouchées à la main)")
    ap.add_argument("--exclure", default="", help="codes à ne pas installer, séparés par des virgules (après contrôle visuel)")
    a = ap.parse_args()
    projet, dossier = Path(a.projet), Path(a.dossier)
    img_json = projet / "apps/api/prisma/gima/images.json"
    imgs = json.loads(img_json.read_text(encoding="utf-8")) if img_json.exists() else {}
    ba = Path("avant_apres"); ba.mkdir(exist_ok=True)
    tpl = modele()
    exclus = {c.strip() for c in a.exclure.split(",") if c.strip()}
    a_controler = []
    rapport = []
    for f in sorted(dossier.glob("*_1.jp*g")):
        code = f.name.split("_")[0]
        im0 = cv2.imdecode(np.fromfile(str(f), np.uint8), cv2.IMREAD_COLOR)
        if im0 is None:
            rapport.append((code, f.name, "ILLISIBLE")); continue
        if a.tel_quel:
            dst = projet / "apps/web/public/produits" / code / f"{code}_1.jpg"
            dst.parent.mkdir(parents=True, exist_ok=True)
            ok, buf = cv2.imencode(".jpg", im0, [cv2.IMWRITE_JPEG_QUALITY, 92]); buf.tofile(str(dst))
            imgs[code] = [f"/produits/{code}/{code}_1.jpg"]
            rapport.append((code, f.name, "INSTALLEE_TELLE_QUELLE")); continue
        im = im0.copy()
        logos = trouver_logos(im, tpl, 0.5)
        for r in logos:
            im = effacer(im, r)
        reste = trouver_logos(im, tpl, 0.4) + petites_bannieres(im)
        if code in exclus:
            # retire aussi une image déjà installée lors d'un passage précédent
            imgs.pop(code, None)
            vieux = projet / "apps/web/public/produits" / code / f"{code}_1.jpg"
            if vieux.exists():
                vieux.unlink()
            rapport.append((code, f.name, "EXCLUE_PAR_VOUS")); continue
        if not logos:
            statut = "INSTALLEE_A_CONTROLER" if reste else "INSTALLEE_SANS_LOGO"
            if reste:
                a_controler.append((code, im0))
        else:
            statut = "A_RETRAVAILLER_RESTE_GIMA" if reste else "NETTOYEE"
        if statut.startswith("A_RETRAVAILLER"):
            if logos:
                cote = np.hstack([im0, im]); ok, b2 = cv2.imencode(".jpg", cote, [cv2.IMWRITE_JPEG_QUALITY, 80]); b2.tofile(str(ba / f"{code}.jpg"))
            rapport.append((code, f.name, statut)); continue  # NON installée : reste dans le dossier, le produit garde le logo de la boutique
        dst = projet / "apps/web/public/produits" / code / f"{code}_1.jpg"
        dst.parent.mkdir(parents=True, exist_ok=True)
        ok, buf = cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, 92]); buf.tofile(str(dst))
        imgs[code] = [f"/produits/{code}/{code}_1.jpg"]
        if logos:
            cote = np.hstack([cv2.resize(im0, (im0.shape[1], im0.shape[0])), im])
            ok, b2 = cv2.imencode(".jpg", cote, [cv2.IMWRITE_JPEG_QUALITY, 80]); b2.tofile(str(ba / f"{code}.jpg"))
        rapport.append((code, f.name, statut))
    img_json.write_text(json.dumps(imgs, ensure_ascii=False, indent=0), encoding="utf-8")
    # planches de contrôle visuel : 12 vignettes par page, avec le code
    for k in range(0, len(a_controler), 12):
        vign = []
        for code, im0 in a_controler[k:k + 12]:
            v = cv2.resize(im0, (320, 240)); cv2.putText(v, code, (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2); vign.append(v)
        while len(vign) % 4: vign.append(np.full((240, 320, 3), 255, np.uint8))
        planche = np.vstack([np.hstack(vign[i:i + 4]) for i in range(0, len(vign), 4)])
        ok, b = cv2.imencode(".jpg", planche, [cv2.IMWRITE_JPEG_QUALITY, 85]); b.tofile(f"a_controler_{k // 12 + 1}.jpg")
    with open("rapport_logos.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh, delimiter=";"); w.writerow(["code", "fichier", "statut"]); w.writerows(rapport)
    from collections import Counter
    for k, v in Counter(r[2] for r in rapport).most_common():
        print(f"{v:5d}  {k}")
    print("\nContrôlez le dossier avant_apres et les planches a_controler_*.jpg, puis : npm run db:seed:catalogue -w apps/api  (relancer l'API, vider apps\\web\\.next)")


if __name__ == "__main__":
    main()
