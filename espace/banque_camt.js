/* Lecteur des relevés camt.053 (ISO 20022) pour Finances › Banque (demande 117).
   Livré par l'usine (fiche ACRB-0812-02-CAMT053, commit 3ba6fece3b, banc 58/58) ; intégré le 09/12/2026 avec le décodage
   des entités XML (&amp; &lt; &#233;…) ajouté ici. Appelé par bce/banque_lire.js quand le fichier est un relevé XML.
   Sans dépendance ; navigateur (window.camt053) et Node (module.exports). */

function localName(tag) {
  if (!tag) return "";
  var i = tag.indexOf(":");
  return i >= 0 ? tag.slice(i + 1) : tag;
}

function parseAttrs(raw) {
  var attrs = {};
  var re = /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  var m;
  while ((m = re.exec(raw))) {
    attrs[m[1]] = m[2] != null ? m[2] : m[3];
  }
  return attrs;
}

/**
 * Analyseur XML minimal : arbre { name, attrs, children, text }.
 * Lève une Error en cas de balise non fermée ou de XML illisible.
 */
function parseXml(texte) {
  if (texte == null || typeof texte !== "string" || !texte.trim()) {
    throw new Error("XML vide");
  }
  var s = texte.replace(/^\uFEFF/, "");
  s = s.replace(/<\?[\s\S]*?\?>/g, "");
  s = s.replace(/<!--[\s\S]*?-->/g, "");
  s = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");

  var root = { name: "#document", attrs: {}, children: [], text: "" };
  var stack = [root];
  var i = 0;
  var n = s.length;

  while (i < n) {
    if (s.charAt(i) !== "<") {
      var j = s.indexOf("<", i);
      if (j < 0) j = n;
      var txt = s.slice(i, j);
      if (txt.trim()) {
        var cur = stack[stack.length - 1];
        cur.text += txt;
        cur.children.push({ name: "#text", attrs: {}, children: [], text: txt });
      }
      i = j;
      continue;
    }

    if (s.slice(i, i + 2) === "</") {
      var end = s.indexOf(">", i + 2);
      if (end < 0) throw new Error("balise fermante non terminée");
      var closeName = localName(s.slice(i + 2, end).trim());
      if (stack.length <= 1) throw new Error("fermeture sans ouverture: " + closeName);
      var opened = stack.pop();
      if (localName(opened.name) !== closeName) {
        throw new Error("balise non fermée: attendu " + opened.name + ", reçu " + closeName);
      }
      i = end + 1;
      continue;
    }

    if (s.slice(i, i + 2) === "<!") {
      var skip = s.indexOf(">", i);
      if (skip < 0) throw new Error("declaration non terminée");
      i = skip + 1;
      continue;
    }

    var gt = s.indexOf(">", i + 1);
    if (gt < 0) throw new Error("balise non fermée");
    var inside = s.slice(i + 1, gt).trim();
    var selfClose = false;
    if (inside.charAt(inside.length - 1) === "/") {
      selfClose = true;
      inside = inside.slice(0, -1).trim();
    }
    var sp = inside.search(/\s/);
    var rawName = sp < 0 ? inside : inside.slice(0, sp);
    var attrRaw = sp < 0 ? "" : inside.slice(sp + 1);
    if (!rawName) throw new Error("balise sans nom");
    var node = {
      name: rawName,
      attrs: parseAttrs(attrRaw),
      children: [],
      text: ""
    };
    stack[stack.length - 1].children.push(node);
    if (!selfClose) stack.push(node);
    i = gt + 1;
  }

  if (stack.length !== 1) {
    throw new Error("balise non fermée: " + stack[stack.length - 1].name);
  }
  return root;
}

function childrenByName(node, name) {
  var out = [];
  if (!node || !node.children) return out;
  for (var c = 0; c < node.children.length; c++) {
    var ch = node.children[c];
    if (ch.name !== "#text" && localName(ch.name) === name) out.push(ch);
  }
  return out;
}

function firstByName(node, name) {
  var list = childrenByName(node, name);
  return list.length ? list[0] : null;
}

function deepFirst(node, name) {
  if (!node) return null;
  if (node.name !== "#text" && localName(node.name) === name) return node;
  if (!node.children) return null;
  for (var i = 0; i < node.children.length; i++) {
    var found = deepFirst(node.children[i], name);
    if (found) return found;
  }
  return null;
}

function entites(t) {
  return String(t).replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, function (m, e) {
    if (e === "amp") return "&"; if (e === "lt") return "<"; if (e === "gt") return ">"; if (e === "quot") return '"'; if (e === "apos") return "'";
    var c = e.charAt(1) === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    try { return String.fromCodePoint(c); } catch (x) { return m; }
  });
}

function textOf(node) {
  return entites(textBrut(node));
}

function textBrut(node) {
  if (!node) return "";
  if (node.text && node.text.trim()) {
    var direct = "";
    for (var i = 0; i < node.children.length; i++) {
      var ch = node.children[i];
      if (ch.name === "#text") direct += ch.text;
    }
    if (direct) return direct.replace(/\s+/g, " ").trim();
  }
  var parts = [];
  function walk(n) {
    if (!n) return;
    if (n.name === "#text") {
      parts.push(n.text);
      return;
    }
    for (var i = 0; i < (n.children || []).length; i++) walk(n.children[i]);
  }
  walk(node);
  return parts.join("").replace(/\s+/g, " ").trim();
}

function findPath(node, names) {
  var cur = node;
  for (var i = 0; i < names.length; i++) {
    if (!cur) return null;
    cur = firstByName(cur, names[i]);
  }
  return cur;
}

function parseAmount(raw) {
  if (raw == null) return null;
  var t = String(raw).trim().replace(/\s/g, "");
  if (!t) return null;
  t = t.replace(",", ".");
  var n = Number(t);
  if (!isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

function signedAmount(amt, cdtDbt) {
  var a = amt == null ? 0 : amt;
  var ind = (cdtDbt || "").toUpperCase();
  if (ind === "DBIT") return Math.round(-Math.abs(a) * 100) / 100;
  return Math.round(Math.abs(a) * 100) / 100;
}

function dateOf(node) {
  if (!node) return "";
  var dt = firstByName(node, "Dt") || firstByName(node, "DtTm");
  var t = textOf(dt || node);
  if (!t) return "";
  if (t.length >= 10) return t.slice(0, 10);
  return t;
}

function balTypeCd(bal) {
  var tp = firstByName(bal, "Tp");
  if (!tp) return "";
  var cdOr = firstByName(tp, "CdOrPrtry") || tp;
  var cd = firstByName(cdOr, "Cd");
  return textOf(cd);
}

function codeOperation(ntryOrTx) {
  var bk = firstByName(ntryOrTx, "BkTxCd");
  if (!bk) return "";
  var domn = firstByName(bk, "Domn");
  if (!domn) {
    var prtry = findPath(bk, ["Prtry", "Cd"]);
    return textOf(prtry);
  }
  var cd = textOf(firstByName(domn, "Cd"));
  var fmly = firstByName(domn, "Fmly");
  var fCd = fmly ? textOf(firstByName(fmly, "Cd")) : "";
  var sub = fmly ? textOf(firstByName(fmly, "SubFmlyCd")) : "";
  var parts = [];
  if (cd) parts.push(cd);
  if (fCd) parts.push(fCd);
  if (sub) parts.push(sub);
  return parts.join("+");
}

function digitsOnly(s) {
  return String(s || "").replace(/\D/g, "");
}

function valideReferenceBelge(refBrute) {
  var d = digitsOnly(refBrute);
  if (d.length !== 12) return false;
  var dix = d.slice(0, 10);
  var deux = parseInt(d.slice(10, 12), 10);
  var mod = Number(BigInt(dix) % 97n);
  if (mod === 0) mod = 97;
  return deux === mod;
}

function formateBelge(refBrute) {
  var d = digitsOnly(refBrute);
  if (d.length !== 12) return null;
  return "+++" + d.slice(0, 3) + "/" + d.slice(3, 7) + "/" + d.slice(7, 12) + "+++";
}

function valideRF(refBrute) {
  var raw = String(refBrute || "").replace(/\s+/g, "").toUpperCase();
  if (!/^RF[0-9]{2}[A-Z0-9]+$/.test(raw)) return false;
  var rearranged = raw.slice(4) + raw.slice(0, 4);
  var converted = "";
  for (var i = 0; i < rearranged.length; i++) {
    var c = rearranged.charAt(i);
    if (c >= "0" && c <= "9") converted += c;
    else converted += String(c.charCodeAt(0) - 55);
  }
  var rest = 0n;
  for (var j = 0; j < converted.length; j++) {
    rest = (rest * 10n + BigInt(converted.charAt(j))) % 97n;
  }
  return rest === 1n;
}

function formateRF(refBrute) {
  var raw = String(refBrute || "").replace(/\s+/g, "").toUpperCase();
  if (!valideRF(raw)) return null;
  return raw;
}

function communicationStructuree(refNodeText) {
  if (!refNodeText) return null;
  var t = String(refNodeText).trim();
  if (!t) return null;
  var compact = t.replace(/\s+/g, "").toUpperCase();
  if (/^RF[0-9]{2}/.test(compact)) {
    return formateRF(compact);
  }
  if (valideReferenceBelge(t)) return formateBelge(t);
  return null;
}

function ustrdJoin(rmt) {
  if (!rmt) return "";
  var parts = [];
  var list = childrenByName(rmt, "Ustrd");
  for (var i = 0; i < list.length; i++) {
    var u = textOf(list[i]);
    if (u) parts.push(u);
  }
  return parts.join(" ");
}

function strdRef(rmt) {
  if (!rmt) return "";
  var strds = childrenByName(rmt, "Strd");
  for (var i = 0; i < strds.length; i++) {
    var ref = findPath(strds[i], ["CdtrRefInf", "Ref"]);
    var t = textOf(ref);
    if (t) return t;
  }
  return "";
}

function partyName(rltd, sens) {
  if (!rltd) return "";
  var side = sens === "DBIT" ? "Cdtr" : "Dbtr";
  var p = firstByName(rltd, side);
  if (!p) {
    p = firstByName(rltd, sens === "DBIT" ? "Dbtr" : "Cdtr");
  }
  return textOf(firstByName(p, "Nm"));
}

function partyIban(rltd, sens) {
  if (!rltd) return "";
  var side = sens === "DBIT" ? "CdtrAcct" : "DbtrAcct";
  var acct = firstByName(rltd, side);
  if (!acct) {
    acct = firstByName(rltd, sens === "DBIT" ? "DbtrAcct" : "CdtrAcct");
  }
  var iban = findPath(acct, ["Id", "IBAN"]);
  return textOf(iban);
}

function txAmountAndInd(tx, fallbackAmt, fallbackInd) {
  var amtNode =
    findPath(tx, ["AmtDtls", "TxAmt", "Amt"]) ||
    findPath(tx, ["AmtDtls", "InstdAmt", "Amt"]) ||
    firstByName(tx, "Amt");
  var amt = amtNode ? parseAmount(textOf(amtNode)) : null;
  var ccy = "";
  if (amtNode && amtNode.attrs) {
    ccy = amtNode.attrs.Ccy || amtNode.attrs.ccy || "";
  }
  var indNode = firstByName(tx, "CdtDbtInd");
  var ind = textOf(indNode) || fallbackInd || "";
  if (amt == null) {
    amt = fallbackAmt;
  }
  return { amt: amt, ind: ind, ccy: ccy };
}

function emptyResult(nom) {
  return {
    format: "camt053",
    nom: nom || "",
    banque: "",
    compte: "",
    devise: "",
    solde_ouverture: null,
    date_ouverture: "",
    solde_cloture: null,
    date_cloture: "",
    releves: [],
    mouvements: [],
    rejets: [],
    infos: []
  };
}

function lireStmt(stmt, compteDefaut) {
  var compte = textOf(findPath(stmt, ["Acct", "Id", "IBAN"])) || compteDefaut || "";
  var devise =
    textOf(findPath(stmt, ["Acct", "Ccy"])) ||
    textOf(findPath(stmt, ["Acct", "Id", "Othr", "Id"])) ||
    "";

  var solde_ouverture = null;
  var date_ouverture = "";
  var solde_cloture = null;
  var date_cloture = "";
  var bals = childrenByName(stmt, "Bal");
  for (var b = 0; b < bals.length; b++) {
    var bal = bals[b];
    var cd = balTypeCd(bal);
    var amtNode = firstByName(bal, "Amt");
    var amt = parseAmount(textOf(amtNode));
    var ind = textOf(firstByName(bal, "CdtDbtInd"));
    var signed = signedAmount(amt, ind || "CRDT");
    if (amtNode && !devise) {
      devise = amtNode.attrs.Ccy || amtNode.attrs.ccy || devise;
    }
    var dt = dateOf(firstByName(bal, "Dt"));
    if (cd === "OPBD") {
      solde_ouverture = signed;
      date_ouverture = dt;
      if (amtNode) devise = devise || amtNode.attrs.Ccy || "";
    }
    if (cd === "CLBD") {
      solde_cloture = signed;
      date_cloture = dt;
      if (amtNode) devise = devise || amtNode.attrs.Ccy || "";
    }
  }

  var sequence = textOf(firstByName(stmt, "ElctrncSeqNb")) || textOf(firstByName(stmt, "LglSeqNb")) || "";
  var mouvements = [];
  var rejets = [];
  var ntries = childrenByName(stmt, "Ntry");

  for (var ni = 0; ni < ntries.length; ni++) {
    var ntry = ntries[ni];
    var ligne = ni + 1;
    var ntryAmtNode = firstByName(ntry, "Amt");
    var ntryAmt = parseAmount(textOf(ntryAmtNode));
    var ntryInd = textOf(firstByName(ntry, "CdtDbtInd")) || "CRDT";
    var ntryCcy = "";
    if (ntryAmtNode) ntryCcy = ntryAmtNode.attrs.Ccy || ntryAmtNode.attrs.ccy || devise || "";
    var book = dateOf(firstByName(ntry, "BookgDt"));
    var val = dateOf(firstByName(ntry, "ValDt"));
    var reference =
      textOf(firstByName(ntry, "AcctSvcrRef")) || textOf(firstByName(ntry, "NtryRef")) || "";
    var ntryCode = codeOperation(ntry);

    var detailsNodes = childrenByName(ntry, "NtryDtls");
    var txs = [];
    for (var d = 0; d < detailsNodes.length; d++) {
      var tlist = childrenByName(detailsNodes[d], "TxDtls");
      for (var t = 0; t < tlist.length; t++) txs.push(tlist[t]);
    }

    if (txs.length === 0) {
      var rmt0 = firstByName(ntry, "RmtInf");
      var rltd0 = firstByName(ntry, "NtryDtls")
        ? firstByName(firstByName(ntry, "NtryDtls"), "TxDtls")
        : null;
      // parties sometimes under Ntry via RltdPties in a single TxDtls — already empty
      var rltdParties = firstByName(ntry, "RltdPties");
      var refStrd = strdRef(rmt0);
      mouvements.push({
        ligne: ligne,
        date: book,
        date_valeur: val,
        montant: signedAmount(ntryAmt, ntryInd),
        devise: ntryCcy || devise,
        compte: compte,
        reference: reference,
        sequence: sequence,
        code_operation: ntryCode,
        contrepartie_nom: partyName(rltdParties, ntryInd),
        contrepartie_iban: partyIban(rltdParties, ntryInd),
        communication: ustrdJoin(rmt0),
        communication_structuree: communicationStructuree(refStrd)
      });
      continue;
    }

    if (txs.length > 1) {
      var somme = 0;
      var txSignedList = [];
      for (var x = 0; x < txs.length; x++) {
        var ai = txAmountAndInd(txs[x], null, ntryInd);
        var signedTx = signedAmount(ai.amt, ai.ind || ntryInd);
        txSignedList.push({ tx: txs[x], ai: ai, signed: signedTx });
        somme += signedTx;
      }
      somme = Math.round(somme * 100) / 100;
      var attendu = signedAmount(ntryAmt, ntryInd);
      if (somme !== attendu) {
        rejets.push({
          ligne: ligne,
          raison: "détail groupé incohérent",
          texte:
            "somme TxDtls=" +
            somme +
            " vs Ntry=" +
            attendu
        });
        continue;
      }
      for (var y = 0; y < txSignedList.length; y++) {
        var item = txSignedList[y];
        var tx = item.tx;
        var rltd = firstByName(tx, "RltdPties");
        var rmt = firstByName(tx, "RmtInf");
        var refTx =
          textOf(findPath(tx, ["Refs", "AcctSvcrRef"])) ||
          textOf(findPath(tx, ["Refs", "TxId"])) ||
          textOf(findPath(tx, ["Refs", "EndToEndId"])) ||
          reference;
        var refS = strdRef(rmt);
        var indTx = item.ai.ind || ntryInd;
        mouvements.push({
          ligne: ligne,
          date: book,
          date_valeur: val,
          montant: item.signed,
          devise: item.ai.ccy || ntryCcy || devise,
          compte: compte,
          reference: refTx,
          sequence: sequence,
          code_operation: codeOperation(tx) || ntryCode,
          contrepartie_nom: partyName(rltd, indTx),
          contrepartie_iban: partyIban(rltd, indTx),
          communication: ustrdJoin(rmt),
          communication_structuree: communicationStructuree(refS)
        });
      }
      continue;
    }

    // une seule TxDtls
    var tx1 = txs[0];
    var ai1 = txAmountAndInd(tx1, ntryAmt, ntryInd);
    var rltd1 = firstByName(tx1, "RltdPties");
    var rmt1 = firstByName(tx1, "RmtInf") || firstByName(ntry, "RmtInf");
    var ref1 =
      textOf(findPath(tx1, ["Refs", "AcctSvcrRef"])) ||
      textOf(findPath(tx1, ["Refs", "TxId"])) ||
      reference;
    var refS1 = strdRef(rmt1);
    var ind1 = ai1.ind || ntryInd;
    mouvements.push({
      ligne: ligne,
      date: book,
      date_valeur: val,
      montant: signedAmount(ai1.amt != null ? ai1.amt : ntryAmt, ind1),
      devise: ai1.ccy || ntryCcy || devise,
      compte: compte,
      reference: ref1,
      sequence: sequence,
      code_operation: codeOperation(tx1) || ntryCode,
      contrepartie_nom: partyName(rltd1, ind1),
      contrepartie_iban: partyIban(rltd1, ind1),
      communication: ustrdJoin(rmt1),
      communication_structuree: communicationStructuree(refS1)
    });
  }

  return {
    compte: compte,
    devise: devise,
    solde_ouverture: solde_ouverture,
    date_ouverture: date_ouverture,
    solde_cloture: solde_cloture,
    date_cloture: date_cloture,
    sequence: sequence,
    mouvements: mouvements,
    rejets: rejets
  };
}

function lireCamt(texte, nom) {
  var out = emptyResult(nom);
  var root;
  try {
    root = parseXml(texte);
  } catch (e) {
    out.rejets.push({
      ligne: 0,
      raison: "xml illisible",
      texte: e && (self.ACRB_DS?ACRB_DS.h(e):e.message) ? String((self.ACRB_DS?ACRB_DS.h(e):e.message)) : String(e)
    });
    return out;
  }

  var doc = firstByName(root, "Document") || root;
  var bk = firstByName(doc, "BkToCstmrStmt") || deepFirst(doc, "BkToCstmrStmt");
  if (!bk) {
    out.rejets.push({
      ligne: 0,
      raison: "structure absente",
      texte: "BkToCstmrStmt introuvable"
    });
    return out;
  }

  var stmts = childrenByName(bk, "Stmt");
  if (!stmts.length) {
    out.rejets.push({
      ligne: 0,
      raison: "structure absente",
      texte: "Stmt introuvable"
    });
    return out;
  }

  for (var i = 0; i < stmts.length; i++) {
    var lu = lireStmt(stmts[i], out.compte);
    out.releves.push({
      index: i + 1,
      compte: lu.compte,
      devise: lu.devise,
      solde_ouverture: lu.solde_ouverture,
      date_ouverture: lu.date_ouverture,
      solde_cloture: lu.solde_cloture,
      date_cloture: lu.date_cloture,
      sequence: lu.sequence,
      mouvements: lu.mouvements.length
    });
    if (i === 0) {
      out.compte = lu.compte;
      out.devise = lu.devise;
      out.solde_ouverture = lu.solde_ouverture;
      out.date_ouverture = lu.date_ouverture;
      out.solde_cloture = lu.solde_cloture;
      out.date_cloture = lu.date_cloture;
    }
    for (var m = 0; m < lu.mouvements.length; m++) out.mouvements.push(lu.mouvements[m]);
    for (var r = 0; r < lu.rejets.length; r++) out.rejets.push(lu.rejets[r]);
  }

  return out;
}

var api = {
  lireCamt: lireCamt,
  parseXml: parseXml,
  valideReferenceBelge: valideReferenceBelge,
  valideRF: valideRF,
  communicationStructuree: communicationStructuree
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
if (typeof globalThis !== "undefined") {
  globalThis.camt053 = api;
}
