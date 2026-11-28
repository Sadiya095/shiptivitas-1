
import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

const LANE_STATUSES = {
  backlog: 'backlog',
  inProgress: 'in-progress',
  complete: 'complete',
};

export default class Board extends React.Component {
  constructor(props) {
    super(props);

  this.state = {
  clients: {
    backlog: [],
    inProgress: [],
    complete: [],
  },
};  

    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    };

    this.drake = null;
this.dragOrigin = null;
this.handleDrag = this.handleDrag.bind(this);
this.handleDrop = this.handleDrop.bind(this);
  }

componentDidMount() {
  const containers = [
    this.swimlanes.backlog.current,
    this.swimlanes.inProgress.current,
    this.swimlanes.complete.current,
  ];

  this.drake = Dragula(containers);
  this.drake.on('drag', this.handleDrag);
  this.drake.on('drop', this.handleDrop);
  fetch('http://localhost:3001/api/v1/clients')
  .then(response => {
    if (!response.ok) {
      throw new Error('Failed to fetch clients');
    }
    return response.json();
  })
  .then(data => {
    const clients = {
      backlog: [],
      inProgress: [],
      complete: [],
    };

    data.forEach(client => {
      const key = client.status === 'in-progress'
        ? 'inProgress'
        : client.status;

      clients[key].push({
        ...client,
        id: String(client.id),
      });
    });

    this.setState({ clients });
  })
  .catch(error => console.error('Error loading clients:', error));
}

  componentWillUnmount() {
    if (this.drake) {
      this.drake.destroy();
    }
  }

  handleDrag(el, source) {
  this.dragOrigin = {
    source,
    nextSibling: el.nextSibling,
  };
}

handleDrop(el, target, source, sibling) {
  const lanes = {
    backlog: LANE_STATUSES.backlog,
    inProgress: LANE_STATUSES.inProgress,
    complete: LANE_STATUSES.complete,
  };

  const targetKey = Object.keys(this.swimlanes).find(
    key => this.swimlanes[key].current === target
  );

  if (!targetKey || !this.dragOrigin) return;

  const cardId = el.getAttribute('data-id');
  const siblingId = sibling ? sibling.getAttribute('data-id') : null;

  // Restore the DOM before React updates it.
  const originalNextSibling = this.dragOrigin.nextSibling;

  if (originalNextSibling && originalNextSibling.parentNode === source) {
    source.insertBefore(el, originalNextSibling);
  } else {
    source.appendChild(el);
  }

  this.dragOrigin = null;

  this.setState(previousState => {
    const clients = {
      backlog: [...previousState.clients.backlog],
      inProgress: [...previousState.clients.inProgress],
      complete: [...previousState.clients.complete],
    };

    let draggedClient = null;

    Object.keys(clients).forEach(key => {
      const index = clients[key].findIndex(
        client => client.id === cardId
      );

      if (index !== -1) {
        draggedClient = clients[key].splice(index, 1)[0];
      }
    });

    if (!draggedClient) return null;

    draggedClient = {
      ...draggedClient,
      status: lanes[targetKey],
    };

    const targetLane = clients[targetKey];

    const insertIndex = siblingId
      ? targetLane.findIndex(client => client.id === siblingId)
      : -1;

    if (insertIndex === -1) {
      targetLane.push(draggedClient);
    } else {
      targetLane.splice(insertIndex, 0, draggedClient);
    }

    return { clients };
}, () => {
  const updatedLane = this.state.clients[targetKey];

  const updatedIndex = updatedLane.findIndex(
    client => client.id === cardId
  );

  if (updatedIndex === -1) return;

  const updatedClient = updatedLane[updatedIndex];

  fetch(`http://localhost:3001/api/v1/clients/${cardId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      status: updatedClient.status,
      priority: updatedIndex + 1,
    }),
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to update client');
      }
      return response.json();
    })
    .catch(error => console.error('Error updating client:', error));
});
}

  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix'],
      ['6','Boehm and Sons','Automated Systematic Paradigm'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude'],
      ['10','Romaguera Inc','Managed Foreground Toolset'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: LANE_STATUSES.backlog,
    }));
  }

  renderSwimlane(name, clients, ref) {
    return (
      <Swimlane
        name={name}
        clients={clients}
        dragulaRef={ref}
      />
    );
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane(
                'Backlog',
                this.state.clients.backlog,
                this.swimlanes.backlog
              )}
            </div>

            <div className="col-md-4">
              {this.renderSwimlane(
                'In Progress',
                this.state.clients.inProgress,
                this.swimlanes.inProgress
              )}
            </div>

            <div className="col-md-4">
              {this.renderSwimlane(
                'Complete',
                this.state.clients.complete,
                this.swimlanes.complete
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
