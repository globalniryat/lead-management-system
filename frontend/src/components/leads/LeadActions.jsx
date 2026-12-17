import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, IconButton, ListItemIcon, Menu, MenuItem, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditIcon from '@mui/icons-material/EditOutlined';
import MoreIcon from '@mui/icons-material/MoreHorizRounded';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import { canModifyLead } from '../../auth/permissions';
import { DESTRUCTIVE_TEXT } from '../../theme/tokens';
import { leadEditPath, leadPath } from '../../utils/constants';

export default function LeadActions({ lead, compact, user, onDelete }) {
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  const editable = canModifyLead(user, lead);

  if (compact) {
    const go = (path) => {
      setAnchor(null);
      navigate(path);
    };
    return (
      <>
        <IconButton onClick={(event) => setAnchor(event.currentTarget)} aria-label={`More actions for ${lead.name}`} aria-haspopup="menu">
          <MoreIcon />
        </IconButton>
        <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <MenuItem onClick={() => go(leadPath(lead.id))}>
            <ListItemIcon>
              <VisibilityIcon fontSize="small" />
            </ListItemIcon>
            View
          </MenuItem>
          {editable && (
            <MenuItem onClick={() => go(leadEditPath(lead.id))}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              Edit
            </MenuItem>
          )}
          {editable && (
            <MenuItem
              onClick={() => {
                setAnchor(null);
                onDelete(lead);
              }}
              sx={{ color: DESTRUCTIVE_TEXT }}
            >
              <ListItemIcon>
                <DeleteIcon fontSize="small" />
              </ListItemIcon>
              Delete
            </MenuItem>
          )}
        </Menu>
      </>
    );
  }

  return (
    <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
      <Tooltip title="View">
        <IconButton component={RouterLink} to={leadPath(lead.id)} aria-label={`View ${lead.name}`}>
          <VisibilityIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {editable && (
        <>
          <Tooltip title="Edit">
            <IconButton onClick={() => navigate(leadEditPath(lead.id))} aria-label={`Edit ${lead.name}`}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              onClick={() => onDelete(lead)}
              aria-label={`Delete ${lead.name}`}
              sx={{ '&:hover, &:focus-visible': { color: DESTRUCTIVE_TEXT, bgcolor: 'rgba(255, 59, 48, 0.1)' } }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </>
      )}
    </Box>
  );
}
