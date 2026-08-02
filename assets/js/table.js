export class DataTable {
  constructor(tableId, data, columns, onEdit, onDelete) {
    this.tableBody = document.querySelector(`#${tableId} tbody`);
    this.data = data;
    this.filteredData = data;
    this.columns = columns;
    this.onEdit = onEdit;
    this.onDelete = onDelete;
    this.render();
  }

  filter(query) {
    const lowerQuery = query.toLowerCase();
    this.filteredData = this.data.filter(row => {
      return Object.values(row).some(val => 
        String(val).toLowerCase().includes(lowerQuery)
      );
    });
    this.render();
  }

  updateData(newData) {
    this.data = newData;
    this.filteredData = newData;
    this.render();
  }

  render() {
    this.tableBody.innerHTML = '';
    
    if (this.filteredData.length === 0) {
      this.tableBody.innerHTML = `<tr><td colspan="${this.columns.length + 1}" style="text-align:center;">No records found.</td></tr>`;
      return;
    }

    this.filteredData.forEach(row => {
      const tr = document.createElement('tr');
      
      this.columns.forEach(col => {
        const td = document.createElement('td');
        if (col === 'RSVP_Status') {
          const badgeClass = row[col].toLowerCase();
          td.innerHTML = `<span class="badge ${badgeClass}">${row[col]}</span>`;
        } else {
          td.textContent = row[col] || '-';
        }
        tr.appendChild(td);
      });

      // Actions Column
      const actionTd = document.createElement('td');
      actionTd.className = 'action-btns';
      
      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => this.onEdit(row.FamilyID);
      
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.style.color = 'var(--danger-color)';
      deleteBtn.onclick = () => this.onDelete(row.FamilyID);

      actionTd.appendChild(editBtn);
      actionTd.appendChild(deleteBtn);
      tr.appendChild(actionTd);

      this.tableBody.appendChild(tr);
    });
  }
}