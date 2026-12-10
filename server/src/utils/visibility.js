// Built-in data (owner: null) is visible to everyone; the rest only to its owner
exports.visibleTo = (userId) => ({ $or: [{ owner: null }, { owner: userId }] });

exports.isOwner = (doc, userId) => Boolean(doc.owner) && String(doc.owner) === String(userId);