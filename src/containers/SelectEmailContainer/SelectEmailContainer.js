import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Icon from '../../components/icons';
import { loggedInUserSelector } from '../../redux/selectors/users.js';
import { logout } from '../../redux/modules/auth.js';

const SelectEmailContainer = ({ email, allEmails }) =>
  !allEmails || allEmails.length < 2 ? (
    email
  ) : (
    <>
      {allEmails.map(e => (
        <div key={e} className={e === email ? 'fw-bold' : 'timid clickable'}>
          <Icon icon={e === email ? 'circle-check' : ['far', 'circle']} gapRight />
          {e}
        </div>
      ))}
    </>
  );

SelectEmailContainer.propTypes = {
  email: PropTypes.string,
  allEmails: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default connect(
  state => ({
    user: loggedInUserSelector(state),
  }),
  dispatch => ({
    logout: () => dispatch(logout()),
  })
)(SelectEmailContainer);
